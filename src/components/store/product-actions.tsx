"use client";

import Link from "next/link";
import { GitCompareArrows, Heart, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { errorText } from "@/lib/fetcher";
import { cn } from "@/lib/utils";
import { useCart } from "@/stores/cart";
import { COMPARE_MAX, useCompare, useLists, useWishlist } from "@/stores/lists";

export function AddToCart({ productId, name }: { productId: string; name: string }) {
  const add = useCart((s) => s.add);
  return (
    <Button
      size="sm"
      className="w-full"
      aria-label={`${name}: səbətə at`}
      onClick={() => {
        add({ productId, variantId: null, quantity: 1 });
        notifyAdded(name);
      }}
    >
      <ShoppingCart aria-hidden /> Səbətə at
    </Button>
  );
}

export function notifyAdded(name: string) {
  toast.success("Səbətə əlavə olundu", {
    description: name,
    action: (
      <Link href="/sebet" className="text-accent ml-auto text-sm font-semibold underline">
        Səbətə keç
      </Link>
    ),
  });
}

const round =
  "grid size-10 place-items-center rounded-full border border-border bg-background/85 transition-colors hover:border-accent hover:text-accent";

export function WishButton({
  productId,
  name,
  withLabel,
}: {
  productId: string;
  name: string;
  withLabel?: boolean;
}) {
  const active = useWishlist().includes(productId);
  const toggle = useLists((s) => s.toggleWish);
  const onClick = () =>
    void toggle(productId)
      .then((added) => toast(added ? "Seçilmişlərə əlavə olundu" : "Seçilmişlərdən silindi"))
      .catch((e: unknown) => toast.error(errorText(e)));
  const icon = <Heart className={cn("size-4.5", active && "fill-primary text-primary")} aria-hidden />;
  if (withLabel)
    return (
      <Button variant="outline" aria-pressed={active} onClick={onClick}>
        {icon} {active ? "Seçilib" : "Seçilmişlərə at"}
      </Button>
    );
  return (
    <button
      type="button"
      className={round}
      aria-pressed={active}
      aria-label={`${name}: seçilmişlər`}
      onClick={onClick}
    >
      {icon}
    </button>
  );
}

export function CompareButton({
  productId,
  name,
  withLabel,
}: {
  productId: string;
  name: string;
  withLabel?: boolean;
}) {
  const active = useCompare().includes(productId);
  const toggle = useLists((s) => s.toggleCompare);
  const onClick = () => {
    const result = toggle(productId);
    if (result === "full") toast.error(`Ən çox ${COMPARE_MAX} məhsul müqayisə etmək olar`);
    else toast(result === "added" ? "Müqayisəyə əlavə olundu" : "Müqayisədən silindi");
  };
  const icon = <GitCompareArrows className={cn("size-4.5", active && "text-accent")} aria-hidden />;
  if (withLabel)
    return (
      <Button variant="outline" aria-pressed={active} onClick={onClick}>
        {icon} {active ? "Müqayisədədir" : "Müqayisə et"}
      </Button>
    );
  return (
    <button
      type="button"
      className={cn(round, active && "border-accent")}
      aria-pressed={active}
      aria-label={`${name}: müqayisə`}
      onClick={onClick}
    >
      {icon}
    </button>
  );
}
