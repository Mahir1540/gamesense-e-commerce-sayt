"use server";

import { revalidatePath } from "next/cache";
import { addressSchema, passwordSchema, profileSchema } from "@/lib/schemas";
import { assertUser, createSession } from "@/server/auth";
import { db } from "@/server/db";
import { AppError } from "@/server/errors";
import { run } from "@/server/handle";
import { hashPassword, verifyPassword } from "@/server/password";
import { rateLimit } from "@/server/rate-limit";

export async function updateProfile(input: unknown) {
  return run(async () => {
    const user = await assertUser();
    await db.user.update({ where: { id: user.id }, data: profileSchema.parse(input) });
    revalidatePath("/hesab");
    return null;
  });
}

export async function changePassword(input: unknown) {
  return run(async () => {
    const user = await assertUser();
    const { current, next } = passwordSchema.parse(input);
    if (user.role === "ADMIN") throw new AppError("Admin şifrəsi yalnız serverdən yenilənir.", 403);
    await rateLimit(`password:${user.id}`, 5, 900);
    const row = await db.user.findUniqueOrThrow({ where: { id: user.id }, select: { passwordHash: true } });
    if (!(await verifyPassword(current, row.passwordHash)))
      throw new AppError("Hazırkı şifrə yanlışdır.", 403);
    await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
    await db.session.deleteMany({ where: { userId: user.id } }); // Digər cihazlardan çıxış
    await createSession(user.id, false);
    return null;
  });
}

export async function saveAddress(input: unknown) {
  return run(async () => {
    const user = await assertUser();
    const data = addressSchema.parse(input);
    const count = await db.address.count({ where: { userId: user.id } });
    if (count >= 10) throw new AppError("Ən çox 10 ünvan saxlamaq olar.");
    const isDefault = data.isDefault || count === 0;
    await db.$transaction([
      ...(isDefault
        ? [db.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } })]
        : []),
      db.address.create({ data: { ...data, isDefault, userId: user.id } }),
    ]);
    revalidatePath("/hesab/unvanlar");
    return null;
  });
}

export async function makeDefaultAddress(id: string) {
  return run(async () => {
    const user = await assertUser();
    if (!(await db.address.count({ where: { id, userId: user.id } })))
      throw new AppError("Ünvan tapılmadı.", 404);
    await db.$transaction([
      db.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } }),
      db.address.updateMany({ where: { id, userId: user.id }, data: { isDefault: true } }),
    ]);
    revalidatePath("/hesab/unvanlar");
    return null;
  });
}

export async function deleteAddress(id: string) {
  return run(async () => {
    const user = await assertUser();
    await db.address.deleteMany({ where: { id, userId: user.id } });
    revalidatePath("/hesab/unvanlar");
    return null;
  });
}
