export interface CouponRule {
  type: "PERCENT" | "FIXED";
  value: number;
  minSubtotal: number;
  usageLimit: number | null;
  usedCount: number;
  startsAt: Date | null;
  endsAt: Date | null;
  isActive: boolean;
}

export interface DeliveryRule {
  price: number;
  freeFrom: number | null;
}

export type CouponProblem = "inactive" | "not_started" | "expired" | "used_up" | "min_subtotal";

export function couponProblem(c: CouponRule, subtotal: number, now = new Date()): CouponProblem | null {
  if (!c.isActive) return "inactive";
  if (c.startsAt && c.startsAt > now) return "not_started";
  if (c.endsAt && c.endsAt < now) return "expired";
  if (c.usageLimit != null && c.usedCount >= c.usageLimit) return "used_up";
  if (subtotal < c.minSubtotal) return "min_subtotal";
  return null;
}

export function couponDiscount(c: Pick<CouponRule, "type" | "value">, subtotal: number): number {
  const raw = c.type === "PERCENT" ? Math.round((subtotal * c.value) / 100) : c.value;
  return Math.min(Math.max(raw, 0), subtotal);
}

export interface Totals {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}

export function computeTotals(input: {
  lines: { unitPrice: number; quantity: number }[];
  coupon?: Pick<CouponRule, "type" | "value"> | null;
  delivery?: DeliveryRule | null;
}): Totals {
  const subtotal = input.lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const discount = input.coupon ? couponDiscount(input.coupon, subtotal) : 0;
  const d = input.delivery;
  // Pulsuz çatdırılma həddi endirimdən sonrakı məbləğə tətbiq olunur.
  const free = !d || (d.freeFrom != null && subtotal - discount >= d.freeFrom);
  const shipping = free ? 0 : d.price;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
