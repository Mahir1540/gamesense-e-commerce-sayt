import "server-only";
import { db } from "./db";
import { AppError } from "./errors";

/** Postgres əsaslı limit: serverless mühitdə bütün instansiyalar üçün ortaqdır. */
export async function rateLimit(key: string, limit: number, windowSec: number): Promise<void> {
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${key}, 1, (now() AT TIME ZONE 'UTC') + make_interval(secs => ${windowSec}))
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" < (now() AT TIME ZONE 'UTC') THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" < (now() AT TIME ZONE 'UTC') THEN EXCLUDED."resetAt" ELSE "RateLimit"."resetAt" END
    RETURNING "count"`;
  if (Math.random() < 0.01) await db.rateLimit.deleteMany({ where: { resetAt: { lt: new Date() } } });
  if ((rows[0]?.count ?? 0) > limit) {
    throw new AppError("Çox sayda cəhd edildi. Bir az sonra yenidən yoxlayın.", 429);
  }
}
