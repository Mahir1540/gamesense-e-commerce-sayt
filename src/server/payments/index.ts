import "server-only";
import { epoint } from "./epoint";
import type { PaymentProvider } from "./types";

const cash: PaymentProvider = {
  code: "cash",
  label: "Çatdırılmada nağd",
  description: "Məhsulu alanda kuryerə ödəyin",
  shippingOnly: true,
  isEnabled: () => true,
  start: async () => null,
};
const transfer: PaymentProvider = {
  code: "transfer",
  label: "Kartdan karta köçürmə",
  description: "Operator təsdiq zamanı rekvizitləri göndərir",
  isEnabled: () => true,
  start: async () => null,
};

const PROVIDERS: PaymentProvider[] = [cash, transfer, epoint];

export const paymentLabel = (code: string) => PROVIDERS.find((p) => p.code === code)?.label ?? code;

export function getProvider(code: string): PaymentProvider | null {
  return PROVIDERS.find((p) => p.code === code && p.isEnabled()) ?? null;
}

export function availablePayments(requiresShipping: boolean) {
  return PROVIDERS.filter((p) => p.isEnabled() && (requiresShipping || !p.shippingOnly)).map(
    ({ code, label, description }) => ({ code, label, description }),
  );
}
