"use server";

import { revalidatePath } from "next/cache";
import { newsletterSchema, placeOrderSchema, reviewSchema, trackSchema } from "@/lib/schemas";
import { assertUser, getUser } from "@/server/auth";
import { db } from "@/server/db";
import { AppError } from "@/server/errors";
import { run } from "@/server/handle";
import { placeOrder, startPayment } from "@/server/orders";
import { rateLimit } from "@/server/rate-limit";
import { clientIp } from "@/server/request";
import { refreshRating } from "@/server/reviews";

export async function subscribe(input: unknown) {
  return run(async () => {
    const { email } = newsletterSchema.parse(input);
    await rateLimit(`newsletter:${await clientIp()}`, 5, 3600);
    await db.newsletterSubscriber.upsert({ where: { email }, update: {}, create: { email } });
    return null;
  });
}

export async function submitOrder(input: unknown) {
  return run(async () => {
    const data = placeOrderSchema.parse(input);
    await rateLimit(`order:${await clientIp()}`, 10, 3600);
    const user = await getUser();
    const order = await placeOrder(data, user?.id ?? null);
    const paymentUrl = data.channel === "WEB" ? await startPayment(order) : null;
    return { url: `/sifaris/tesdiq/${order.number}?t=${order.accessToken}`, paymentUrl };
  });
}

export async function retryPayment(number: string, token: string) {
  return run(async () => {
    await rateLimit(`pay:${await clientIp()}`, 10, 3600);
    const order = await db.order.findFirst({ where: { number: String(number), accessToken: String(token) } });
    if (!order || order.paymentStatus === "PAID" || order.status === "CANCELLED")
      throw new AppError("Bu sifariş üçün ödəniş mümkün deyil.", 409);
    const url = await startPayment(order);
    if (!url) throw new AppError("Ödəniş səhifəsi açılmadı. Bir az sonra yenidən cəhd edin.", 502);
    return { url };
  });
}

export async function trackOrder(input: unknown) {
  return run(async () => {
    const { number, phone } = trackSchema.parse(input);
    await rateLimit(`track:${await clientIp()}`, 10, 600);
    const order = await db.order.findFirst({
      where: { number, phone },
      select: {
        number: true,
        status: true,
        total: true,
        createdAt: true,
        deliveryName: true,
        history: { orderBy: { createdAt: "asc" }, select: { status: true, createdAt: true } },
      },
    });
    if (!order)
      throw new AppError("Sifariş tapılmadı. Nömrəni və sifarişdə yazdığınız telefonu yoxlayın.", 404);
    return order;
  });
}

export async function submitReview(input: unknown) {
  return run(async () => {
    const user = await assertUser();
    const { productId, rating, body } = reviewSchema.parse(input);
    await rateLimit(`review:${user.id}`, 10, 86_400);
    const bought = await db.orderItem.findFirst({
      where: { productId, order: { userId: user.id, status: "DELIVERED" } },
      select: { id: true },
    });
    if (!bought)
      throw new AppError(
        "Rəyi yalnız bu məhsulu hesabı ilə alan və təhvil götürən müştərilər yaza bilər.",
        403,
      );
    await db.review.upsert({
      where: { productId_userId: { productId, userId: user.id } },
      create: { productId, userId: user.id, rating, body },
      update: { rating, body, status: "PENDING" },
    });
    await refreshRating(productId);
    revalidatePath("/mehsul/[slug]", "page");
    return null;
  });
}
