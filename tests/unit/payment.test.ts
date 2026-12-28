import { afterEach, describe, expect, it } from "vitest";
import { epoint, epointSignature, parseEpointCallback } from "@/server/payments/epoint";
import { hashPassword, verifyPassword } from "@/server/password";

const encode = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64");

describe("Epoint adapteri", () => {
  afterEach(() => {
    delete process.env.EPOINT_PUBLIC_KEY;
    delete process.env.EPOINT_PRIVATE_KEY;
  });
  const data = encode({ order_id: "GS-1", status: "success", transaction: "te1", amount: 12.5 });
  it("açarsız aktiv deyil", () => {
    expect(epoint.isEnabled()).toBe(false);
    process.env.EPOINT_PUBLIC_KEY = "i1";
    expect(epoint.isEnabled()).toBe(false);
    process.env.EPOINT_PRIVATE_KEY = "secret";
    expect(epoint.isEnabled()).toBe(true);
  });
  it("düzgün imzalı bildirişi qəbul edir", () =>
    expect(parseEpointCallback(data, epointSignature(data, "secret"), "secret")).toEqual({
      orderNumber: "GS-1",
      providerRef: "te1",
      amount: 1250,
      status: "PAID",
    }));
  it("saxta imzanı rədd edir", () =>
    expect(parseEpointCallback(data, epointSignature(data, "other"), "secret")).toBeNull());
});

describe("şifrə", () => {
  it("hash yoxlanılır", async () => {
    const hash = await hashPassword("Sinaq12345");
    expect(hash).not.toContain("Sinaq");
    expect(await verifyPassword("Sinaq12345", hash)).toBe(true);
    expect(await verifyPassword("sehv", hash)).toBe(false);
    expect(await verifyPassword("Sinaq12345", null)).toBe(false);
  });
});
