import { quoteSchema } from "@/lib/schemas";
import { api, readJson } from "@/server/api";
import { quote } from "@/server/orders";
import { rateLimit } from "@/server/rate-limit";
import { clientIp } from "@/server/request";

export const POST = api(async (req) => {
  const input = quoteSchema.parse(await readJson(req));
  // Kupon kodlarını təxmin etməyə qarşı ayrıca, daha sərt limit.
  await rateLimit(
    `${input.couponCode ? "coupon" : "quote"}:${await clientIp()}`,
    input.couponCode ? 60 : 180,
    60,
  );
  return (await quote(input)).result;
});
