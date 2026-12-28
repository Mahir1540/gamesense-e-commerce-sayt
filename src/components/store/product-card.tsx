import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge, Skeleton } from "@/components/ui/misc";
import type { ProductCard as Card } from "@/lib/types";
import { cn } from "@/lib/utils";
import { DiscountTag, Price } from "./price";
import { AddToCart, CompareButton, WishButton } from "./product-actions";
import { ProductImage } from "./product-image";
import { Stars } from "./stars";

export function StockNote({ p }: { p: Pick<Card, "state" | "lowStock" | "stock"> }) {
  if (p.state === "catalog_only")
    return <span className="text-muted-foreground">Kataloq, satışda deyil</span>;
  if (p.state !== "available") return <span className="text-destructive">Stokda bitib</span>;
  if (p.lowStock) return <span className="text-warning">Son {p.stock} ədəd</span>;
  return <span className="text-success">Stokda var</span>;
}

export function ProductCard({ p, className, priority }: { p: Card; className?: string; priority?: boolean }) {
  const game = p.kind === "GAME";
  return (
    <article
      className={cn(
        "group bg-card hover:border-primary relative flex flex-col overflow-hidden rounded-xl border transition-colors",
        className,
      )}
    >
      <ProductImage
        src={p.image}
        alt={p.name}
        art={p.art}
        priority={priority}
        sizes="(min-width:1024px) 300px, 50vw"
        className={game ? "aspect-16/9" : "aspect-square"}
      />
      <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
        <DiscountTag percent={p.discountPercent} />
        {p.isNew && <Badge className="bg-white text-[#0c1424]">Yeni</Badge>}
      </div>
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
        <WishButton productId={p.id} name={p.name} />
        {!game && <CompareButton productId={p.id} name={p.name} />}
      </div>
      <div className="flex grow flex-col gap-2 p-3 sm:p-4">
        <p className="text-muted-foreground text-xs">{p.brand ?? "Steam"}</p>
        <h3 className="line-clamp-2 min-h-10 text-sm leading-5 font-semibold sm:text-base sm:leading-5">
          <Link href={p.href} className="group-hover:text-accent after:absolute after:inset-0">
            {p.name}
          </Link>
        </h3>
        {p.ratingCount > 0 && (
          <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <Stars value={p.rating} /> ({p.ratingCount})
          </div>
        )}
        <p className="text-xs">
          <StockNote p={p} />
        </p>
        <Price price={p.price} oldPrice={p.oldPrice} className="mt-auto" />
        <div className="relative z-10">
          {p.state === "available" && !p.hasVariants ? (
            <AddToCart productId={p.id} name={p.name} />
          ) : (
            <Button asChild size="sm" variant="secondary" className="w-full">
              <Link
                href={p.href}
                aria-label={`${p.name}: ${p.hasVariants && p.state === "available" ? "variant seç" : "ətraflı"}`}
              >
                {p.hasVariants && p.state === "available" ? "Variant seç" : "Ətraflı"}
              </Link>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

export const ProductGrid = ({ products, className }: { products: Card[]; className?: string }) => (
  <div className={cn("grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4", className)}>
    {products.map((p) => (
      <ProductCard key={p.id} p={p} />
    ))}
  </div>
);

export const ProductGridSkeleton = ({ count = 8, className }: { count?: number; className?: string }) => (
  <div
    role="status"
    aria-label="Məhsullar yüklənir"
    className={cn("grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4", className)}
  >
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="bg-card overflow-hidden rounded-xl border">
        <Skeleton className="aspect-square rounded-none" />
        <div className="grid gap-2.5 p-4">
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-4" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-9" />
        </div>
      </div>
    ))}
  </div>
);
