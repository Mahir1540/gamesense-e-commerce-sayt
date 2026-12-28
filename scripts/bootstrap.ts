import "dotenv/config";
import { execFileSync } from "node:child_process";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

/**
 * İlk deploy üçün: baza boşdursa kataloqu doldurur, admin yoxdursa ADMIN_EMAIL/ADMIN_PASSWORD ilə yaradır.
 * Sonrakı deploy-larda mövcud məlumata və admin şifrəsinə toxunmur.
 */
async function main() {
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  const [products, admins] = await Promise.all([
    db.product.count(),
    db.user.count({ where: { role: "ADMIN" } }),
  ]);
  await db.$disconnect();
  const run = (file: string) => execFileSync("npx", ["tsx", file], { stdio: "inherit" });

  if (products === 0) run("prisma/seed.ts");
  else console.log(`Kataloq var (${products} məhsul), seed ötürüldü.`);

  if (admins > 0) console.log("Admin var, ötürüldü.");
  else if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) run("scripts/create-admin.ts");
  else console.warn("Admin yaradılmadı: ADMIN_EMAIL və ADMIN_PASSWORD yazıb yenidən deploy edin.");
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
});
