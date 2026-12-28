import { createHash, timingSafeEqual } from "node:crypto";
import type { PaymentOrder, PaymentProvider, PaymentResult } from "./types";

const API = "https://epoint.az/api/1/request";

export function epointSignature(data: string, privateKey: string): string {
  return createHash("sha1")
    .update(privateKey + data + privateKey)
    .digest("base64");
}

export function parseEpointCallback(
  data: string,
  signature: string,
  privateKey: string,
): PaymentResult | null {
  const expected = Buffer.from(epointSignature(data, privateKey));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  const body = JSON.parse(Buffer.from(data, "base64").toString("utf8")) as {
    order_id?: string;
    status?: string;
    transaction?: string;
    amount?: number | string;
  };
  if (!body.order_id || !body.transaction) return null;
  return {
    orderNumber: String(body.order_id),
    providerRef: String(body.transaction),
    amount: Math.round(Number(body.amount) * 100),
    status: body.status === "success" ? "PAID" : "FAILED",
  };
}

export const epoint: PaymentProvider = {
  code: "epoint",
  label: "Bank kartı ilə onlayn",
  description: "Epoint-in təhlükəsiz ödəniş səhifəsinə yönləndiriləcəksiniz",
  isEnabled: () => Boolean(process.env.EPOINT_PUBLIC_KEY && process.env.EPOINT_PRIVATE_KEY),
  async start(order: PaymentOrder) {
    const { appUrl } = await import("../request");
    const back = `${appUrl()}/sifaris/tesdiq/${order.number}?t=${order.accessToken}`;
    const data = Buffer.from(
      JSON.stringify({
        public_key: process.env.EPOINT_PUBLIC_KEY,
        amount: (order.total / 100).toFixed(2),
        currency: "AZN",
        language: "az",
        order_id: order.number,
        description: `GameSense sifariş ${order.number}`,
        success_redirect_url: back,
        error_redirect_url: back,
      }),
    ).toString("base64");
    const res = await fetch(API, {
      method: "POST",
      body: new URLSearchParams({
        data,
        signature: epointSignature(data, process.env.EPOINT_PRIVATE_KEY ?? ""),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const json = (await res.json()) as { status?: string; redirect_url?: string; message?: string };
    if (json.status !== "success" || !json.redirect_url?.startsWith("https://")) {
      throw new Error(`Epoint: ${json.message ?? res.status}`);
    }
    return json.redirect_url;
  },
  async verifyWebhook(req) {
    const form = await req.formData();
    return parseEpointCallback(
      String(form.get("data") ?? ""),
      String(form.get("signature") ?? ""),
      process.env.EPOINT_PRIVATE_KEY ?? "",
    );
  },
};
