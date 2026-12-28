import { api } from "@/server/api";
import { suggest } from "@/server/catalog";
import { rateLimit } from "@/server/rate-limit";
import { clientIp } from "@/server/request";

export const GET = api(async (req) => {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 100);
  if (q.length < 2) return { items: [] };
  await rateLimit(`search:${await clientIp()}`, 120, 60);
  return { items: await suggest(q) };
});
