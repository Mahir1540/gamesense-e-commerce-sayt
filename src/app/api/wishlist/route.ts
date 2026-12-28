import { z } from "zod";
import { api, readJson } from "@/server/api";
import { assertUser } from "@/server/auth";
import { db } from "@/server/db";

const one = z.object({ productId: z.string().max(40) });

export const POST = api(async (req) => {
  const user = await assertUser();
  const { ids } = z.object({ ids: z.array(z.string().max(40)).max(200) }).parse(await readJson(req));
  if (ids.length) {
    const found = await db.product.findMany({ where: { id: { in: ids } }, select: { id: true } });
    await db.wishlistItem.createMany({
      data: found.map((p) => ({ userId: user.id, productId: p.id })),
      skipDuplicates: true,
    });
  }
  const items = await db.wishlistItem.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return { ids: items.map((i) => i.productId) };
});

export const PUT = api(async (req) => {
  const user = await assertUser();
  const { productId } = one.parse(await readJson(req));
  await db.wishlistItem.createMany({ data: [{ userId: user.id, productId }], skipDuplicates: true });
  return { ok: true };
});

export const DELETE = api(async (req) => {
  const user = await assertUser();
  const { productId } = one.parse(await readJson(req));
  await db.wishlistItem.deleteMany({ where: { userId: user.id, productId } });
  return { ok: true };
});
