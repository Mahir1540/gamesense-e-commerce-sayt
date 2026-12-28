import { describe, expect, it } from "vitest";
import { computeTotals, couponDiscount, couponProblem, type CouponRule } from "@/lib/pricing";

const coupon: CouponRule = {
  type: "PERCENT",
  value: 10,
  minSubtotal: 10000,
  usageLimit: 5,
  usedCount: 0,
  startsAt: null,
  endsAt: null,
  isActive: true,
};
const now = new Date("2026-01-15T00:00:00Z");

describe("səbət hesabı", () => {
  it("kupon və çatdırılmanı toplayır", () => {
    expect(
      computeTotals({
        lines: [{ unitPrice: 5000, quantity: 2 }],
        coupon,
        delivery: { price: 500, freeFrom: 15000 },
      }),
    ).toEqual({ subtotal: 10000, discount: 1000, shipping: 500, total: 9500 });
  });
  it("pulsuz çatdırılma endirimdən sonrakı məbləğə baxır", () => {
    const delivery = { price: 500, freeFrom: 10000 };
    expect(computeTotals({ lines: [{ unitPrice: 10000, quantity: 1 }], delivery }).shipping).toBe(0);
    expect(computeTotals({ lines: [{ unitPrice: 10000, quantity: 1 }], coupon, delivery }).shipping).toBe(
      500,
    );
  });
  it("sabit kupon məbləği mənfiyə salmır", () =>
    expect(couponDiscount({ type: "FIXED", value: 9999 }, 5000)).toBe(5000));
  it.each([
    [{ isActive: false }, "inactive"],
    [{ startsAt: new Date("2026-02-01") }, "not_started"],
    [{ endsAt: new Date("2026-01-01") }, "expired"],
    [{ usedCount: 5 }, "used_up"],
    [{ minSubtotal: 99999 }, "min_subtotal"],
    [{}, null],
  ])("kupon şərti %o → %s", (patch, expected) =>
    expect(couponProblem({ ...coupon, ...patch }, 10000, now)).toBe(expected),
  );
});
