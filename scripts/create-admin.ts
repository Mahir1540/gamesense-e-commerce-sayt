import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { zAdminPassword } from "../src/lib/schemas";
import { hashPassword } from "../src/server/password";

/** Admin yaradır və ya mövcud adminin şifrəsini yeniləyir. Köhnə sessiyalar bağlanır. */
async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("ADMIN_EMAIL və ADMIN_PASSWORD mühit dəyişənlərini yazın.");
  const check = zAdminPassword.safeParse(password);
  if (!check.success) throw new Error(check.error.issues[0]?.message);
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  const passwordHash = await hashPassword(password);
  const user = await db.user.upsert({
    where: { email },
    update: { passwordHash, role: "ADMIN", deletedAt: null },
    create: { email, passwordHash, name: "Admin", role: "ADMIN" },
  });
  await db.session.deleteMany({ where: { userId: user.id } });
  await db.$disconnect();
  console.log(`Admin hazırdır: ${email}`);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
});
