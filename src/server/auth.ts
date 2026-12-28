import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { AppError } from "./errors";
import { clientIp } from "./request";

export const CUSTOMER_COOKIE = "gs_session";
export const ADMIN_COOKIE = "gs_admin";
const CUSTOMER_TTL = 30 * 24 * 3600;
const ADMIN_TTL = 12 * 3600;

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
export const newToken = () => randomBytes(32).toString("base64url");

/** Admin və müştəri sessiyaları ayrıdır: mağazaya giriş admin panelə icazə vermir. */
export async function createSession(userId: string, isAdmin: boolean) {
  const token = newToken();
  const ttl = isAdmin ? ADMIN_TTL : CUSTOMER_TTL;
  await db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await db.session.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      isAdmin,
      ip: await clientIp(),
      userAgent: (await headers()).get("user-agent")?.slice(0, 200),
      expiresAt: new Date(Date.now() + ttl * 1000),
    },
  });
  (await cookies()).set(isAdmin ? ADMIN_COOKIE : CUSTOMER_COOKIE, token, {
    httpOnly: true,
    secure: process.env.APP_URL?.startsWith("https://") || Boolean(process.env.VERCEL),
    sameSite: isAdmin ? "strict" : "lax",
    path: "/",
    maxAge: ttl,
  });
}

export async function destroySession(isAdmin: boolean) {
  const jar = await cookies();
  const name = isAdmin ? ADMIN_COOKIE : CUSTOMER_COOKIE;
  const token = jar.get(name)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  jar.delete(name);
}

async function load(name: string, isAdmin: boolean) {
  const token = (await cookies()).get(name)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    select: {
      isAdmin: true,
      expiresAt: true,
      user: { select: { id: true, email: true, name: true, phone: true, role: true, deletedAt: true } },
    },
  });
  if (!session || session.isAdmin !== isAdmin || session.expiresAt < new Date() || session.user.deletedAt)
    return null;
  if (isAdmin && session.user.role !== "ADMIN") return null;
  return session.user;
}

export const getUser = cache(() => load(CUSTOMER_COOKIE, false));
export const getAdmin = cache(() => load(ADMIN_COOKIE, true));

export async function requireUser(next = "/hesab") {
  const user = await getUser();
  if (!user) redirect(`/giris?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireAdminPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/giris");
  return admin;
}

export async function assertUser() {
  const user = await getUser();
  if (!user) throw new AppError("Davam etmək üçün hesabınıza daxil olun.", 401);
  return user;
}

export async function assertAdmin() {
  const admin = await getAdmin();
  if (!admin) throw new AppError("Admin sessiyası bitib. Yenidən daxil olun.", 401);
  return admin;
}
