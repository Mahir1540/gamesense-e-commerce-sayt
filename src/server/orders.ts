import "server-only";
import { randomInt } from "node:crypto";
import type { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { purchaseState } from "@/lib/availability";
import type { ArtKind, OrderStatusKey } from "@/lib/labels";
import { computeTotals, couponProblem, type CouponProblem } from "@/lib/pricing";
import type { placeOrderSchema, quoteSchema } from "@/lib/schemas";
import type { Quote, QuoteLine } from "@/lib/types";
import { newToken } from "./auth";
import { refreshStore } from "./cache";
import { productHref } from "./catalog";
import { db } from "./db";
import { sendOrderEmails } from "./email";
import { AppError } from "./errors";
import { availablePayments, getProvider } from "./payments";
import type { PaymentResult } from "./payments/types";
import { getSettings } from "./settings";
import { formatMoney } from "@/lib/money";

type Tx = Prisma.TransactionClient;
type QuoteInput = z.output<typeof quoteSchema>;
type PlaceInput = z.output<typeof placeOrderSchema>;

const COUPON_MESSAGE: Record<CouponProblem, string> = {
  inactive: "Bu kupon aktiv deyil",
  not_started: "Bu kuponun müddəti hələ başlamayıb",
  expired: "Bu kuponun müddəti bitib",
  used_up: "Bu kuponun istifadə limiti dolub",
  min_subtotal: "Səbət məbləği bu kupon üçün kifayət deyil",
};

async function priceLines(tx: Tx, input: QuoteInput["lines"]) {
  const merged = new Map<string, QuoteInput["lines"][number]>();
  for (const l of input) {
    const key = `${l.productId}:${l.variantId ?? ""}`;
    merged.set(key, { ...l, quantity: Math.min(20, l.quantity + (merged.get(key)?.quantity ?? 0)) });
  }
  const products = await tx.product.findMany({
    where: { id: { in: input.map((l) => l.productId) }, deletedAt: null },
    include: {
      variants: true,
      game: true,
      category: { select: { art: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
    },
  });
  const byId = new Map(products.map((p) => [p.id, p]));
  return [...merged].flatMap(([key, l]) => {
    const p = byId.get(l.productId);
    if (!p) return [];
    const variant = p.variants.find((v) => v.id === l.variantId) ?? null;
    const state = purchaseState(p);
    const stock = p.variants.length ? (variant?.stock ?? 0) : p.stock;
    const max = Math.min(stock, 20);
    const problem =
      state === "catalog_only"
        ? "Bu oyun yalnız kataloqdadır, sifariş edilə bilməz"
        : state === "unavailable"
          ? "Məhsul artıq satışda deyil"
          : p.variants.length > 0 && !variant
            ? "Variant seçilməyib"
            : state === "out_of_stock" || max === 0
              ? "Stokda bitib"
              : l.quantity > max
                ? `Stokda yalnız ${max} ədəd var`
                : null;
    const line: QuoteLine = {
      key,
      productId: p.id,
      variantId: variant?.id ?? null,
      name: p.name,
      variantName: variant?.name ?? null,
      href: productHref(p),
      image: p.images[0]?.url ?? null,
      art: p.category.art as ArtKind,
      unitPrice: p.price + (variant?.priceDelta ?? 0),
      quantity: l.quantity,
      maxQuantity: max,
      problem,
    };
    return [{ line, sku: variant?.sku ?? p.sku, ships: p.kind === "ACCESSORY" }];
  });
}

const DIGITAL = {
  code: "digital",
  name: "Rəqəmsal çatdırılma",
  price: 0,
  freeFrom: null,
  eta: "Ödəniş təsdiqindən sonra emailə",
  needsAddress: false,
};

/** Səbətin yeganə etibarlı hesabı. Brauzerdən heç bir qiymət qəbul edilmir. */
export async function quote(input: QuoteInput, tx: Tx = db) {
  const priced = await priceLines(tx, input.lines);
  const valid = priced.filter((p) => !p.line.problem);
  const requiresShipping = priced.length === 0 || priced.some((p) => p.ships);
  const subtotal = computeTotals({ lines: valid.map((p) => p.line) }).subtotal;

  let couponRow = null;
  let coupon: Quote["coupon"] = null;
  if (input.couponCode) {
    const code = input.couponCode.toUpperCase();
    couponRow = await tx.coupon.findFirst({ where: { code, deletedAt: null } });
    const problem = couponRow ? couponProblem(couponRow, subtotal) : null;
    const error = !couponRow
      ? "Belə kupon tapılmadı"
      : problem === "min_subtotal"
        ? `Bu kupon ${formatMoney(couponRow.minSubtotal)} və yuxarı səbət üçündür`
        : problem
          ? COUPON_MESSAGE[problem]
          : null;
    if (error) couponRow = null;
    coupon = { code, error };
  }

  const deliveryMethods = requiresShipping
    ? (await getSettings()).deliveryMethods
        .filter((m) => m.isActive)
        .map(({ code, name, price, freeFrom, eta, needsAddress }) => ({
          code,
          name,
          price,
          freeFrom,
          eta,
          needsAddress,
        }))
    : [DIGITAL];
  const delivery = deliveryMethods.find((m) => m.code === input.deliveryCode) ?? deliveryMethods[0];
  if (!delivery) throw new AppError("Hazırda aktiv çatdırılma üsulu yoxdur.", 503);

  const result: Quote = {
    lines: priced.map((p) => p.line),
    totals: computeTotals({
      lines: valid.map((p) => p.line),
      coupon: couponRow,
      delivery: valid.length ? delivery : null,
    }),
    requiresShipping,
    coupon,
    deliveryMethods,
    deliveryCode: delivery.code,
    payments: availablePayments(requiresShipping),
  };
  return { result, priced, couponId: couponRow?.id ?? null, delivery };
}

const orderNumber = () => `GS-${randomInt(10_000_000, 99_999_999)}`;
export const orderInclude = { items: true } satisfies Prisma.OrderInclude;

export async function placeOrder(input: PlaceInput, userId: string | null) {
  const existing = await db.order.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
    include: orderInclude,
  });
  if (existing) return existing;

  const order = await db.$transaction(
    async (tx) => {
      const { result, priced, couponId, delivery } = await quote(input, tx);
      const broken = result.lines.find((l) => l.problem);
      if (broken) throw new AppError(`${broken.name}: ${broken.problem}`, 409);
      if (!priced.length) throw new AppError("Səbət boşdur.");
      if (result.coupon?.error) throw new AppError(result.coupon.error, 409);
      if (delivery.code !== input.deliveryCode) throw new AppError("Çatdırılma üsulunu yenidən seçin.", 409);
      if (delivery.needsAddress && (!input.city || input.address.length < 5))
        throw new AppError("Çatdırılma üçün şəhər və ünvanı yazın.", 422);
      if (!result.payments.some((p) => p.code === input.paymentMethod))
        throw new AppError("Ödəniş üsulunu yenidən seçin.", 409);
      if (result.totals.total !== input.expectedTotal)
        throw new AppError("Qiymət və ya çatdırılma haqqı dəyişib. Yeni məbləği yoxlayıb təsdiqləyin.", 409);

      // Şərtli azaltma: eyni anda gələn iki sifariş son məhsulu iki dəfə sata bilməz.
      // Sabit sıra bir-birini gözləyən əməliyyatların kilidlənməsinin qarşısını alır.
      for (const { line } of [...priced].sort((a, b) => a.line.key.localeCompare(b.line.key))) {
        if (line.variantId) {
          const v = await tx.productVariant.updateMany({
            where: { id: line.variantId, stock: { gte: line.quantity } },
            data: { stock: { decrement: line.quantity } },
          });
          if (!v.count) throw new AppError(`${line.name}: stokda kifayət qədər yoxdur`, 409);
        }
        const p = await tx.product.updateMany({
          where: { id: line.productId, stock: { gte: line.quantity } },
          data: { stock: { decrement: line.quantity }, salesCount: { increment: line.quantity } },
        });
        if (!p.count) throw new AppError(`${line.name}: stokda kifayət qədər yoxdur`, 409);
      }
      if (couponId) {
        const used =
          await tx.$executeRaw`UPDATE "Coupon" SET "usedCount" = "usedCount" + 1 WHERE "id" = ${couponId} AND ("usageLimit" IS NULL OR "usedCount" < "usageLimit")`;
        if (!used) throw new AppError("Bu kuponun istifadə limiti dolub", 409);
      }
      return tx.order.create({
        data: {
          number: orderNumber(),
          accessToken: newToken(),
          idempotencyKey: input.idempotencyKey,
          userId,
          channel: input.channel,
          customerName: input.customerName,
          phone: input.phone,
          email: input.email,
          city: input.city,
          address: input.address,
          note: input.note,
          deliveryCode: delivery.code,
          deliveryName: delivery.name,
          paymentMethod: input.paymentMethod,
          ...result.totals,
          couponCode: couponId ? result.coupon?.code : null,
          items: {
            create: priced.map(({ line, sku }) => ({
              productId: line.productId,
              variantId: line.variantId,
              name: line.name,
              variantName: line.variantName,
              sku,
              unitPrice: line.unitPrice,
              quantity: line.quantity,
            })),
          },
          history: { create: { status: "NEW" } },
        },
        include: orderInclude,
      });
    },
    { timeout: 15_000 },
  );

  refreshStore();
  await sendOrderEmails(order);
  return order;
}

/** Onlayn ödənişi başladır; provayder cavab vermirsə sifariş qalır, müştəri təkrar cəhd edə bilər. */
export async function startPayment(order: {
  id: string;
  number: string;
  accessToken: string;
  total: number;
  paymentMethod: string;
}) {
  const provider = getProvider(order.paymentMethod);
  if (!provider) return null;
  try {
    return await provider.start(order);
  } catch (error) {
    console.error("[payment]", error);
    return null;
  }
}

/** Webhook təkrar gələ bilər: (provider, providerRef) unikaldır və nəticə dəyişmir. */
export async function applyPayment(provider: string, r: PaymentResult) {
  await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { number: r.orderNumber } });
    if (!order || order.paymentMethod !== provider) throw new AppError("Sifariş tapılmadı", 404);
    const paid = r.status === "PAID" && r.amount === order.total;
    if (r.status === "PAID" && !paid)
      console.error(`[payment] ${order.number}: məbləğ uyğun deyil (${r.amount} ≠ ${order.total})`);
    const data = {
      orderId: order.id,
      provider,
      providerRef: r.providerRef,
      amount: r.amount,
      status: paid ? "PAID" : "FAILED",
    } as const;
    await tx.payment.upsert({
      where: { provider_providerRef: { provider, providerRef: r.providerRef } },
      create: data,
      update: { status: data.status },
    });
    if (order.paymentStatus !== "PAID")
      await tx.order.update({ where: { id: order.id }, data: { paymentStatus: data.status } });
  });
}

const NEXT: Record<OrderStatusKey, OrderStatusKey[]> = {
  NEW: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "SHIPPED", "DELIVERED", "CANCELLED"],
  PREPARING: ["SHIPPED", "DELIVERED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: [],
};
export const nextStatuses = (s: OrderStatusKey) => NEXT[s];

/** Ləğv zamanı stok və kupon bir dəfə geri qaytarılır. */
export async function changeStatus(id: string, status: OrderStatusKey, note: string) {
  const order = await db.$transaction(async (tx) => {
    const current = await tx.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
    if (!NEXT[current.status].includes(status)) throw new AppError("Bu statusa keçmək mümkün deyil.", 409);
    const changed = await tx.order.updateMany({ where: { id, status: current.status }, data: { status } });
    if (!changed.count) throw new AppError("Sifariş artıq dəyişdirilib. Səhifəni yeniləyin.", 409);
    await tx.orderStatusHistory.create({ data: { orderId: id, status, note } });
    if (status === "CANCELLED") {
      for (const item of current.items) {
        if (item.variantId)
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } },
          });
        if (item.productId)
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity }, salesCount: { decrement: item.quantity } },
          });
      }
      if (current.couponCode)
        await tx.coupon.updateMany({
          where: { code: current.couponCode, usedCount: { gt: 0 } },
          data: { usedCount: { decrement: 1 } },
        });
    }
    return { ...current, previous: current.status };
  });
  refreshStore();
  return order;
}
