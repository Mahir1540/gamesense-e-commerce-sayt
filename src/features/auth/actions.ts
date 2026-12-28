"use server";

import { redirect } from "next/navigation";
import { forgotSchema, loginSchema, registerSchema, resetSchema } from "@/lib/schemas";
import { isInternalPath } from "@/lib/utils";
import { audit } from "@/server/audit";
import { createSession, destroySession, hashToken, newToken } from "@/server/auth";
import { db } from "@/server/db";
import { sendResetEmail } from "@/server/email";
import { AppError } from "@/server/errors";
import { run } from "@/server/handle";
import { hashPassword, verifyPassword } from "@/server/password";
import { rateLimit } from "@/server/rate-limit";
import { clientIp } from "@/server/request";

async function checkCredentials(input: unknown, admin: boolean) {
  const { email, password } = loginSchema.parse(input);
  const scope = admin ? "admin-login" : "login";
  // Həm IP, həm də hesab üzrə: tək hesaba çoxlu IP-dən hücum da məhdudlaşır.
  await rateLimit(`${scope}:ip:${await clientIp()}`, admin ? 10 : 20, 900);
  await rateLimit(`${scope}:email:${email}`, admin ? 5 : 10, 900);
  const user = await db.user.findUnique({ where: { email } });
  const valid = await verifyPassword(password, user?.deletedAt ? null : user?.passwordHash);
  if (!user || !valid || (admin && user.role !== "ADMIN")) {
    if (admin) await audit(null, "login_failed", "session", null, `Uğursuz admin girişi: ${email}`);
    throw new AppError("Email və ya şifrə yanlışdır.", 401);
  }
  await db.rateLimit.deleteMany({ where: { key: `${scope}:email:${email}` } });
  return user;
}

export async function login(input: unknown, next?: string) {
  const res = await run(async () => {
    await createSession((await checkCredentials(input, false)).id, false);
    return null;
  });
  if (res.ok) redirect(isInternalPath(next) ? next : "/hesab");
  return res;
}

export async function adminLogin(input: unknown) {
  const res = await run(async () => {
    const user = await checkCredentials(input, true);
    await createSession(user.id, true);
    await audit(user.id, "login", "session", null, "Admin panelə giriş");
    return null;
  });
  if (res.ok) redirect("/admin");
  return res;
}

export async function register(input: unknown, next?: string) {
  const res = await run(async () => {
    const { name, email, password } = registerSchema.parse(input);
    await rateLimit(`register:${await clientIp()}`, 10, 3600);
    if (await db.user.findUnique({ where: { email }, select: { id: true } }))
      throw new AppError("Bu email ilə hesab artıq var. Daxil olun və ya şifrəni yeniləyin.", 409);
    const user = await db.user.create({ data: { name, email, passwordHash: await hashPassword(password) } });
    await createSession(user.id, false);
    return null;
  });
  if (res.ok) redirect(isInternalPath(next) ? next : "/hesab");
  return res;
}

export async function logout() {
  await destroySession(false);
  redirect("/");
}

export async function adminLogout() {
  await destroySession(true);
  redirect("/admin/giris");
}

export async function forgotPassword(input: unknown) {
  return run(async () => {
    const { email } = forgotSchema.parse(input);
    await rateLimit(`forgot:${await clientIp()}`, 5, 3600);
    await rateLimit(`forgot:${email}`, 3, 3600);
    const user = await db.user.findFirst({ where: { email, deletedAt: null } });
    if (user) {
      const token = newToken();
      await db.passwordResetToken.deleteMany({ where: { userId: user.id } });
      await db.passwordResetToken.create({
        data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 3600_000) },
      });
      await sendResetEmail(email, token);
    }
    return null; // Emailin mövcud olub-olmadığı açıqlanmır.
  });
}

export async function resetPassword(input: unknown) {
  return run(async () => {
    const { token, password } = resetSchema.parse(input);
    await rateLimit(`reset:${await clientIp()}`, 10, 3600);
    const passwordHash = await hashPassword(password);
    await db.$transaction(async (tx) => {
      const row = await tx.passwordResetToken.findUnique({
        where: { tokenHash: hashToken(token) },
        include: { user: true },
      });
      if (!row || row.expiresAt < new Date())
        throw new AppError("Linkin müddəti bitib. Yenisini istəyin.", 410);
      if (row.user.role === "ADMIN") throw new AppError("Admin şifrəsi yalnız serverdən yenilənir.", 403);
      await tx.passwordResetToken.delete({ where: { id: row.id } });
      await tx.user.update({ where: { id: row.userId }, data: { passwordHash } });
      await tx.session.deleteMany({ where: { userId: row.userId } });
    });
    return null;
  });
}
