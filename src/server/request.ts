import "server-only";
import { headers } from "next/headers";

/**
 * Vercel və README-dəki reverse proxy x-real-ip başlığını özü yazır.
 * Tətbiq birbaşa internetə açılmamalıdır, əks halda başlıq saxtalaşdırıla bilər.
 */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return (h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "local").trim().slice(0, 64);
}

export function appUrl(): string {
  const url =
    process.env.APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    "http://localhost:3000";
  return url.replace(/\/$/, "");
}
