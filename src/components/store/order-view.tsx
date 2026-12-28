import { Check } from "lucide-react";
import { Badge, type Tone } from "@/components/ui/misc";
import { ORDER_FLOW, ORDER_STATUS, type OrderStatusKey } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import { cn, formatDate } from "@/lib/utils";
import { Totals } from "./totals";

const TONE: Record<OrderStatusKey, Tone> = {
  NEW: "primary",
  CONFIRMED: "primary",
  PREPARING: "warning",
  SHIPPED: "warning",
  DELIVERED: "success",
  CANCELLED: "danger",
};
export const StatusBadge = ({ status }: { status: OrderStatusKey }) => (
  <Badge tone={TONE[status]}>{ORDER_STATUS[status]}</Badge>
);

export function StatusTimeline({
  status,
  history,
}: {
  status: OrderStatusKey;
  history: { status: OrderStatusKey; createdAt: Date | string }[];
}) {
  if (status === "CANCELLED")
    return (
      <p className="bg-destructive/10 text-destructive rounded-lg p-4 text-sm">Bu sifariş ləğv edilib.</p>
    );
  const current = ORDER_FLOW.indexOf(status);
  return (
    <ol className="grid gap-0 sm:grid-cols-5">
      {ORDER_FLOW.map((s, i) => {
        const at = history.find((h) => h.status === s)?.createdAt;
        const passed = i <= current;
        return (
          <li
            key={s}
            aria-current={i === current ? "step" : undefined}
            className="relative flex gap-3 pb-5 sm:flex-col sm:pb-0"
          >
            {i < 4 && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-7 bottom-0 left-3.25 w-0.5 sm:top-3.25 sm:right-0 sm:bottom-auto sm:left-7 sm:h-0.5 sm:w-auto",
                  i < current ? "bg-primary" : "bg-border",
                )}
              />
            )}
            <span
              className={cn(
                "relative grid size-7 shrink-0 place-items-center rounded-full border-2 text-xs font-bold",
                passed
                  ? "border-primary bg-primary text-white"
                  : "border-input bg-card text-muted-foreground",
              )}
            >
              {passed ? <Check className="size-4" aria-hidden /> : i + 1}
            </span>
            <span className="text-sm">
              <span className={cn("block", passed ? "font-semibold" : "text-muted-foreground")}>
                {ORDER_STATUS[s]}
              </span>
              {at && <span className="text-muted-foreground text-xs">{formatDate(at, true)}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

interface Item {
  id: string;
  name: string;
  variantName: string | null;
  quantity: number;
  unitPrice: number;
}
export function OrderSummary({
  order,
}: {
  order: {
    items: Item[];
    subtotal: number;
    discount: number;
    shipping: number;
    total: number;
    couponCode: string | null;
  };
}) {
  return (
    <div className="grid gap-4">
      <ul className="divide-y text-sm">
        {order.items.map((i) => (
          <li key={i.id} className="flex justify-between gap-4 py-2.5">
            <span>
              {i.name}
              {i.variantName && `, ${i.variantName}`}{" "}
              <span className="text-muted-foreground">× {i.quantity}</span>
            </span>
            <span className="whitespace-nowrap tabular-nums">{formatMoney(i.unitPrice * i.quantity)}</span>
          </li>
        ))}
      </ul>
      <Totals t={order} coupon={order.couponCode} />
    </div>
  );
}
