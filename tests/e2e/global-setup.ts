import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { Client } from "pg";
import { ADMIN, ADMIN_2 } from "./helpers";

/** Yalnız TEST_DATABASE_URL bazasını sıfırlayır, miqrasiya və seed edir. */
export default async function setup() {
  const url = process.env.TEST_DATABASE_URL ?? "";
  if (!new URL(url).pathname.endsWith("_test")) throw new Error("Test bazasının adı _test ilə bitməlidir.");
  // Əvvəlki işə salmadan qalan məlumat keşi yeni baza ilə uyğun gəlmir.
  rmSync(".next/cache/fetch-cache", { recursive: true, force: true });
  const env = {
    ...process.env,
    DATABASE_URL: url,
    DIRECT_DATABASE_URL: url,
    ADMIN_EMAIL: ADMIN.email,
    ADMIN_PASSWORD: ADMIN.password,
  };
  const client = new Client({ connectionString: url });
  await client.connect();
  await client.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
  const npx = (...args: string[]) => execFileSync("npx", args, { env, stdio: "pipe" });
  npx("prisma", "migrate", "deploy");
  npx("tsx", "prisma/seed.ts");
  for (const { email, password } of [ADMIN, ADMIN_2]) {
    env.ADMIN_EMAIL = email;
    env.ADMIN_PASSWORD = password;
    npx("tsx", "scripts/create-admin.ts");
  }
  await client.query(`UPDATE "SiteSetting" SET data = data || '{"whatsapp":"994000000000"}'`);
  await client.end();
}
