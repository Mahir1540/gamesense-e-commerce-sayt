import { describe, expect, it } from "vitest";
import { discountPercent, formatMoney, moneyInput, parseMoney } from "@/lib/money";

describe("money", () => {
  it("manatı Azərbaycan formatında yazır", () => {
    expect(formatMoney(12990)).toBe("129,90\u00a0₼");
    expect(formatMoney(129900)).toBe("1\u00a0299\u00a0₼");
    expect(formatMoney(5)).toBe("0,05\u00a0₼");
  });
  it("vergül, nöqtə və boşluqlu dəyərləri oxuyur", () => {
    expect(parseMoney("1 299,90 ₼")).toBe(129990);
    expect(parseMoney("19.99")).toBe(1999);
  });
  it.each(["", "-5", "abc", "1.999", "1e5"])("yanlış dəyəri rədd edir: %s", (v) =>
    expect(parseMoney(v)).toBeNull(),
  );
  it("forma dəyəri itkisiz geri oxunur", () => expect(parseMoney(moneyInput(123456))).toBe(123456));
  it("endirim faizini hesablayır", () => {
    expect(discountPercent(8000, 10000)).toBe(20);
    expect(discountPercent(100, 100)).toBe(0);
    expect(discountPercent(100, null)).toBe(0);
  });
});
