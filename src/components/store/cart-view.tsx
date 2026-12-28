"use client";

import Link from "next/link";
import { ShoppingCart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { errorText } from "@/lib/fetcher";
import { formatMoney } from "@/lib/money";
import { useQuote } from "@/hooks/use-quote";
import { lineKey, useCart } from "@/stores/cart";
import { CouponBox } from "./coupon-box";
import { ProductImage } from "./product-image";
import { QuantityInput } from "./purchase-panel";
import { Totals } from "./totals";

export const EmptyCart = () => (
  <EmptyState
    icon={<ShoppingCart />}
    title="Səbətin boşdur"
    text="Bəyəndiyin məhsulları əlavə et, sifarişi burada tamamla."
  >
    <Button asChild>
      <Link href="/mehsullar">Məhsullara bax</Link>
    </Button>
  </EmptyState>
);

export function CartView() {
  const q = useQuote();
  const { setQuantity, remove, add } = useCart();
  if (q.empty) return <EmptyCart />;
  if (q.isError && !q.data)
    return (
      <EmptyState title="Səbət yüklənmədi" text={errorText(q.error)}>
        <Button onClick={() => void q.refetch()}>Yenidən cəhd et</Button>
      </EmptyState>
    );
  if (!q.data)
    return (
      <div role="status" aria-label="Səbət yüklənir" className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="grid gap-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );

  // Miqdar və silmə dərhal görünür, məbləğlər serverdən gələnə qədər solğun qalır.
  const local = new Map(q.lines.map((l) => [lineKey(l), l]));
  const known = new Set(q.data.lines.map((l) => l.key));
  const lines = q.data.lines.filter((l) => local.has(l.key));
  const missing = q.isPlaceholderData ? [] : q.lines.filter((l) => !known.has(lineKey(l)));
  const blocked = lines.some((l) => l.problem) || missing.length > 0;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem] lg:gap-8">
      <ul className="bg-card divide-y rounded-xl border">
        {lines.map((l) => {
          const quantity = local.get(l.key)?.quantity ?? l.quantity;
          return (
            <li
              key={l.key}
              className="grid grid-cols-[5rem_1fr] gap-x-4 gap-y-3 p-4 sm:grid-cols-[6rem_1fr_auto]"
            >
              <ProductImage
                src={l.image}
                alt=""
                art={l.art}
                sizes="96px"
                className="aspect-square rounded-lg"
              />
              <div>
                <Link href={l.href} className="hover:text-accent font-semibold">
                  {l.name}
                </Link>
                {l.variantName && <p className="text-muted-foreground text-sm">{l.variantName}</p>}
                <p className="text-muted-foreground mt-1 text-sm">{formatMoney(l.unitPrice)}</p>
                {l.problem && (
                  <p role="alert" className="text-destructive mt-1 text-sm">
                    {l.problem}
                  </p>
                )}
              </div>
              <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:flex-col sm:items-end">
                <strong className="tabular-nums">{formatMoney(l.unitPrice * quantity)}</strong>
                <div className="flex items-center gap-1">
                  <QuantityInput
                    value={quantity}
                    max={Math.max(1, l.maxQuantity)}
                    onChange={(n) => setQuantity(l.key, Math.min(n, Math.max(1, l.maxQuantity)))}
                    label={l.name}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`${l.name}: səbətdən sil`}
                    onClick={() => {
                      const line = local.get(l.key);
                      remove(l.key);
                      toast("Səbətdən silindi", {
                        description: l.name,
                        action: { label: "Geri qaytar", onClick: () => line && add(line) },
                      });
                    }}
                  >
                    <Trash2 aria-hidden />
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
        {missing.map((l) => (
          <li
            key={lineKey(l)}
            className="text-destructive flex items-center justify-between gap-4 p-4 text-sm"
          >
            Bu məhsul artıq satışda deyil.
            <Button variant="outline" size="sm" onClick={() => remove(lineKey(l))}>
              Sil
            </Button>
          </li>
        ))}
      </ul>
      <aside
        aria-label="Sifariş xülasəsi"
        className="bg-card grid gap-5 rounded-xl border p-5 lg:sticky lg:top-40"
      >
        <h2 className="display text-xl">Sifariş xülasəsi</h2>
        <CouponBox applied={q.data.coupon} />
        <div className={q.isPlaceholderData ? "opacity-50" : undefined} aria-busy={q.isPlaceholderData}>
          <Totals t={q.data.totals} coupon={q.data.coupon?.code} estimate />
        </div>
        {blocked ? (
          <p role="alert" className="text-destructive text-sm">
            Davam etmək üçün problemli məhsulu silin və ya miqdarı azaldın.
          </p>
        ) : (
          <Button asChild size="lg">
            <Link href="/sifaris">Sifarişi rəsmiləşdir</Link>
          </Button>
        )}
      </aside>
    </div>
  );
}
