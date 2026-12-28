import { formatMoney } from "@/lib/money";
import type { Totals as T } from "@/lib/pricing";

export function Totals({ t, coupon, estimate }: { t: T; coupon?: string | null; estimate?: boolean }) {
  const row = "flex justify-between gap-4";
  return (
    <dl className="grid gap-2 text-sm tabular-nums">
      <div className={row}>
        <dt className="text-muted-foreground">Məhsullar</dt>
        <dd>{formatMoney(t.subtotal)}</dd>
      </div>
      {t.discount > 0 && (
        <div className={row}>
          <dt className="text-muted-foreground">Kupon{coupon && ` (${coupon})`}</dt>
          <dd className="text-success">−{formatMoney(t.discount)}</dd>
        </div>
      )}
      <div className={row}>
        <dt className="text-muted-foreground">Çatdırılma{estimate && " (təxmini)"}</dt>
        <dd>{t.shipping ? formatMoney(t.shipping) : "Pulsuz"}</dd>
      </div>
      <div className={`${row} mt-1 items-baseline border-t pt-3`}>
        <dt className="font-semibold">Yekun</dt>
        <dd className="display text-2xl" data-testid="total">
          {formatMoney(t.total)}
        </dd>
      </div>
    </dl>
  );
}
