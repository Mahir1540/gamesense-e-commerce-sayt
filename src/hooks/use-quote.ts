import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useHydrated } from "@/hooks/use-hydrated";
import { api } from "@/lib/fetcher";
import type { Quote } from "@/lib/types";
import { useCart } from "@/stores/cart";

/** Səbətin serverdə hesablanmış vəziyyəti: qiymət, stok, kupon, çatdırılma. */
export function useQuote(deliveryCode?: string) {
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const coupon = useCart((s) => s.coupon);
  const query = useQuery({
    queryKey: ["quote", lines, coupon, deliveryCode ?? ""],
    queryFn: ({ signal }) =>
      api<Quote>("/api/cart/quote", {
        method: "POST",
        signal,
        body: { lines, couponCode: coupon || undefined, deliveryCode },
      }),
    enabled: hydrated && lines.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
  return { ...query, lines, coupon, hydrated, empty: hydrated && lines.length === 0 };
}
