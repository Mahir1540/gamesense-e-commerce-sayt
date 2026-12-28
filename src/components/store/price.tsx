import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";

export function Price({
  price,
  oldPrice,
  large,
  className,
}: {
  price: number;
  oldPrice?: number | null;
  large?: boolean;
  className?: string;
}) {
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2 tabular-nums", className)}>
      <span className={cn("display", large ? "text-3xl" : "text-lg")}>{formatMoney(price)}</span>
      {oldPrice ? (
        <s className={cn("text-muted-foreground", large ? "text-lg" : "text-sm")}>
          <span className="sr-only">Köhnə qiymət: </span>
          {formatMoney(oldPrice)}
        </s>
      ) : null}
    </p>
  );
}

export const DiscountTag = ({ percent, className }: { percent: number; className?: string }) =>
  percent > 0 ? (
    <span className={cn("slash display px-2.5 py-1 text-xs text-white", className)}>−{percent}%</span>
  ) : null;
