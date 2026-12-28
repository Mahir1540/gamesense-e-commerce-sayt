import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useHydrated } from "@/hooks/use-hydrated";

export interface CartLine {
  productId: string;
  variantId: string | null;
  quantity: number;
}
export const lineKey = (l: Pick<CartLine, "productId" | "variantId">) =>
  `${l.productId}:${l.variantId ?? ""}`;
const MAX = 20;

interface CartState {
  lines: CartLine[];
  coupon: string;
  add: (line: CartLine) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  setCoupon: (code: string) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      coupon: "",
      add: (line) =>
        set(({ lines }) => {
          const key = lineKey(line);
          const found = lines.some((l) => lineKey(l) === key);
          return {
            lines: found
              ? lines.map((l) =>
                  lineKey(l) === key ? { ...l, quantity: Math.min(MAX, l.quantity + line.quantity) } : l,
                )
              : [...lines, line],
          };
        }),
      setQuantity: (key, quantity) =>
        set(({ lines }) => ({
          lines: lines.map((l) =>
            lineKey(l) === key ? { ...l, quantity: Math.min(MAX, Math.max(1, quantity)) } : l,
          ),
        })),
      remove: (key) => set(({ lines }) => ({ lines: lines.filter((l) => lineKey(l) !== key) })),
      setCoupon: (coupon) => set({ coupon }),
      clear: () => set({ lines: [], coupon: "" }),
    }),
    { name: "gs-cart", version: 1 },
  ),
);

export function useCartCount() {
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.quantity, 0));
  return useHydrated() ? count : 0;
}
