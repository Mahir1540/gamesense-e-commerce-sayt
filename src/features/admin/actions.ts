"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { ORDER_STATUS, type OrderStatusKey } from "@/lib/labels";
import {
  adminPasswordSchema,
  bannerSchema,
  brandSchema,
  bulkSchema,
  categorySchema,
  couponSchema,
  gameSchema,
  homeSectionSchema,
  productSchema,
  settingsFormSchema,
  zMoney,
} from "@/lib/schemas";
import { discountPercent } from "@/lib/money";
import { slugify } from "@/lib/utils";
import { audit } from "@/server/audit";
import { assertAdmin, createSession } from "@/server/auth";
import { refreshStore } from "@/server/cache";
import { db } from "@/server/db";
import { sendStatusEmail } from "@/server/email";
import { AppError } from "@/server/errors";
import { run } from "@/server/handle";
import { changeStatus } from "@/server/orders";
import { hashPassword, verifyPassword } from "@/server/password";
import { rateLimit } from "@/server/rate-limit";
import { bulkUpdate, saveGame as persistGame, saveProduct as persistProduct } from "@/server/products";
import { refreshRating } from "@/server/reviews";
import { SETTINGS_KEY } from "@/server/settings";
import { fetchSteamApp } from "@/server/steam";
import type { Entity } from "./crud-config";

/** Hər admin əməliyyatı: icazə yoxlaması → iş → mağaza keşinin təzələnməsi. */
function admin<T>(fn: (adminId: string) => Promise<T>) {
  return run(async () => {
    const { id } = await assertAdmin();
    const result = await fn(id);
    refreshStore();
    refresh();
    return result;
  });
}
const zId = z.string().min(1).max(40);
const zBaseline = z.object({ stock: z.number(), variants: z.record(z.string(), z.number()) }).nullable();

/** Bütün köhnə sessiyalar bağlanır, bu cihaz üçün yenisi açılır. */
export async function changeAdminPassword(input: unknown) {
  return run(async () => {
    const { id } = await assertAdmin();
    const { current, next } = adminPasswordSchema.parse(input);
    await rateLimit(`password:${id}`, 5, 900);
    const row = await db.user.findUniqueOrThrow({ where: { id }, select: { passwordHash: true } });
    if (!(await verifyPassword(current, row.passwordHash)))
      throw new AppError("Hazırkı şifrə yanlışdır.", 403);
    const passwordHash = await hashPassword(next);
    await db.$transaction([
      db.user.update({ where: { id }, data: { passwordHash } }),
      db.session.deleteMany({ where: { userId: id } }),
    ]);
    await createSession(id, true);
    await audit(id, "password", "session", null, "Admin şifrəsi dəyişdirildi");
    return null;
  });
}

/* ── Məhsul və oyun ────────────────────────────────────── */
export async function saveProduct(id: string | null, input: unknown, baseline: unknown) {
  return admin(async (by) => {
    const data = productSchema.parse(input);
    const base = zBaseline.parse(baseline);
    const res = await db.$transaction((tx) => persistProduct(id && zId.parse(id), data, base, tx));
    await audit(
      by,
      id ? "update" : "create",
      "product",
      res.id,
      res.name,
      res.changes as Prisma.InputJsonValue,
    );
    return { id: res.id };
  });
}

export async function saveGame(id: string | null, input: unknown, baseline: unknown) {
  return admin(async (by) => {
    const res = await persistGame(id && zId.parse(id), gameSchema.parse(input), zBaseline.parse(baseline));
    await audit(by, id ? "update" : "create", "game", res.id, res.name, res.changes as Prisma.InputJsonValue);
    return { id: res.id };
  });
}

export async function loadSteam(appId: unknown) {
  return run(async () => {
    await assertAdmin();
    return fetchSteamApp(z.number().int().positive().parse(appId));
  });
}

/** Siyahıdan birbaşa “Qiyməti dəyiş” */
export async function setPrice(id: string, value: string) {
  return admin(async (by) => {
    const price = zMoney.parse(value);
    const p = await db.product.findUniqueOrThrow({ where: { id: zId.parse(id) } });
    const oldPrice = p.oldPrice && p.oldPrice > price ? p.oldPrice : null;
    await db.product.update({
      where: { id },
      data: { price, oldPrice, discountPercent: discountPercent(price, oldPrice) },
    });
    await audit(by, "price", p.kind === "GAME" ? "game" : "product", id, p.name, { price: [p.price, price] });
    return null;
  });
}

/** Siyahıdan birbaşa “Mövcudluq” */
export async function setAvailability(id: string, isAvailable: boolean) {
  return admin(async (by) => {
    const g = await db.gameDetails.update({
      where: { productId: zId.parse(id) },
      data: { isAvailable: z.boolean().parse(isAvailable) },
      include: { product: { select: { name: true } } },
    });
    await audit(by, "availability", "game", id, g.product.name, { isAvailable });
    return null;
  });
}

export async function bulkProducts(input: unknown) {
  return admin(async (by) => {
    const { ids, op, value } = bulkSchema.parse(input);
    const res = await bulkUpdate(ids, op, value);
    await audit(by, `bulk_${op}`, "product", null, `${res.updated} məhsul, dəyər: ${value || "—"}`, { ids });
    return res;
  });
}

export async function restoreProduct(id: string) {
  return admin(async (by) => {
    const p = await db.product.update({
      where: { id: zId.parse(id) },
      data: { deletedAt: null, status: "DRAFT" },
    });
    await audit(by, "restore", "product", id, p.name);
    return null;
  });
}

/* ── Sadə bölmələr ─────────────────────────────────────── */
const zEntity = z.enum(["category", "brand", "coupon", "banner", "homeSection"]);

async function persistEntity(
  entity: Entity,
  id: string | null,
  input: unknown,
): Promise<{ id: string; label: string }> {
  switch (entity) {
    case "category": {
      const v = categorySchema.parse(input);
      const data = { ...v, slug: v.slug || slugify(v.name), imageUrl: v.imageUrl || null };
      const r = id ? await db.category.update({ where: { id }, data }) : await db.category.create({ data });
      return { id: r.id, label: r.name };
    }
    case "brand": {
      const v = brandSchema.parse(input);
      const data = { ...v, slug: v.slug || slugify(v.name), logoUrl: v.logoUrl || null };
      const r = id ? await db.brand.update({ where: { id }, data }) : await db.brand.create({ data });
      return { id: r.id, label: r.name };
    }
    case "coupon": {
      const v = couponSchema.parse(input);
      const data = {
        ...v,
        value: v.type === "PERCENT" ? v.value / 100 : v.value,
        minSubtotal: v.minSubtotal ?? 0,
      };
      const r = id ? await db.coupon.update({ where: { id }, data }) : await db.coupon.create({ data });
      return { id: r.id, label: r.code };
    }
    case "banner": {
      const v = bannerSchema.parse(input);
      const data = { ...v, imageUrl: v.imageUrl || null };
      const r = id ? await db.banner.update({ where: { id }, data }) : await db.banner.create({ data });
      return { id: r.id, label: r.title };
    }
    case "homeSection": {
      if (!id) throw new AppError("Bölmə növləri sabitdir.");
      const r = await db.homeSection.update({ where: { id }, data: homeSectionSchema.parse(input) });
      return { id: r.id, label: r.title };
    }
  }
}

export async function saveEntity(entityInput: string, id: string | null, input: unknown) {
  return admin(async (by) => {
    const entity = zEntity.parse(entityInput);
    const r = await persistEntity(entity, id && zId.parse(id), input);
    await audit(by, id ? "update" : "create", entity, r.id, r.label);
    return null;
  });
}

async function setDeleted(entity: Entity, id: string, deletedAt: Date | null): Promise<string> {
  const args = { where: { id }, data: { deletedAt } };
  switch (entity) {
    case "category": {
      if (deletedAt && (await db.product.count({ where: { categoryId: id, deletedAt: null } })))
        throw new AppError("Bu kateqoriyada məhsul var. Əvvəlcə onları başqa kateqoriyaya keçirin.", 409);
      return (await db.category.update(args)).name;
    }
    case "brand": {
      if (deletedAt && (await db.product.count({ where: { brandId: id, deletedAt: null } })))
        throw new AppError("Bu brendin məhsulları var. Əvvəlcə onların brendini dəyişin.", 409);
      return (await db.brand.update(args)).name;
    }
    case "coupon":
      return (await db.coupon.update(args)).code;
    case "banner":
      return (await db.banner.update(args)).title;
    case "homeSection":
      throw new AppError("Bölmə silinmir, onu deaktiv edin.");
  }
}

export async function toggleDeleted(entityInput: string, id: string, deleted: boolean) {
  return admin(async (by) => {
    const entity = zEntity.parse(entityInput);
    const label = await setDeleted(entity, zId.parse(id), deleted ? new Date() : null);
    await audit(by, deleted ? "delete" : "restore", entity, id, label);
    return null;
  });
}

/* ── Sifariş, rəy, abunə, parametr ─────────────────────── */
const zStatus = z.enum(Object.keys(ORDER_STATUS) as [OrderStatusKey]);

export async function updateOrderStatus(id: string, status: string, note: string) {
  return admin(async (by) => {
    const next = zStatus.parse(status);
    const order = await changeStatus(zId.parse(id), next, z.string().trim().max(300).parse(note));
    await audit(by, "status", "order", id, order.number, { status: [order.previous, next] });
    const emailed = await sendStatusEmail(order, next);
    return { emailed };
  });
}

export async function updatePaymentStatus(id: string, status: string) {
  return admin(async (by) => {
    const paymentStatus = z.enum(["PENDING", "PAID", "FAILED", "REFUNDED"]).parse(status);
    const before = await db.order.findUniqueOrThrow({
      where: { id: zId.parse(id) },
      select: { paymentStatus: true, number: true },
    });
    await db.order.update({ where: { id }, data: { paymentStatus } });
    await audit(by, "payment", "order", id, before.number, {
      paymentStatus: [before.paymentStatus, paymentStatus],
    });
    return null;
  });
}

export async function moderateReview(id: string, status: string) {
  return admin(async (by) => {
    const r = await db.review.update({
      where: { id: zId.parse(id) },
      data: { status: z.enum(["APPROVED", "REJECTED"]).parse(status) },
    });
    await refreshRating(r.productId);
    await audit(by, "moderate", "review", id, `${r.rating} ulduz, ${status}`);
    return null;
  });
}

export async function deleteSubscriber(id: string) {
  return admin(async (by) => {
    await db.newsletterSubscriber.delete({ where: { id: zId.parse(id) } });
    await audit(by, "delete", "subscriber", id, "Abunəçi silindi");
    return null;
  });
}

export async function saveSettings(input: unknown) {
  return admin(async (by) => {
    const data = settingsFormSchema.parse(input);
    const codes = data.deliveryMethods.map((m) => m.code);
    if (new Set(codes).size !== codes.length)
      throw new AppError("Çatdırılma üsullarının kodları təkrarlanır.");
    await db.siteSetting.upsert({
      where: { key: SETTINGS_KEY },
      create: { key: SETTINGS_KEY, data },
      update: { data },
    });
    await audit(by, "update", "settings", null, "Sayt parametrləri");
    return null;
  });
}
