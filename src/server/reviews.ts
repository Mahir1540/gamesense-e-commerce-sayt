import "server-only";
import { db } from "./db";

/** Reytinq yalnız dərc olunmuş rəylərdən hesablanır. */
export async function refreshRating(productId: string) {
  const agg = await db.review.aggregate({
    where: { productId, status: "APPROVED" },
    _avg: { rating: true },
    _count: true,
  });
  await db.product.update({
    where: { id: productId },
    data: { ratingAvg: agg._avg.rating ?? 0, ratingCount: agg._count },
  });
}
