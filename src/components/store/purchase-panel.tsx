"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PurchaseState } from "@/lib/availability";
import { formatMoney } from "@/lib/money";
import { whatsappUrl } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { useCart } from "@/stores/cart";
import { DiscountTag, Price } from "./price";
import { CompareButton, notifyAdded, WishButton } from "./product-actions";
import { WhatsAppIcon } from "./whatsapp-icon";

interface Variant {
  id: string;
  name: string;
  colorHex: string | null;
  priceDelta: number;
  stock: number;
}
interface Props {
  product: {
    id: string;
    name: string;
    price: number;
    oldPrice: number | null;
    discountPercent: number;
    stock: number;
    lowStockAt: number;
    url: string;
    game: boolean;
  };
  state: PurchaseState;
  variants: Variant[];
  whatsapp: string;
}

export function QuantityInput({
  value,
  max,
  onChange,
  label,
}: {
  value: number;
  max: number;
  onChange: (n: number) => void;
  label: string;
}) {
  const btn = "grid size-11 place-items-center hover:text-accent disabled:opacity-40";
  return (
    <div
      role="group"
      aria-label={`${label}: miqdar`}
      className="border-input inline-flex items-center rounded-md border"
    >
      <button
        type="button"
        className={btn}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        aria-label="Azalt"
      >
        <Minus className="size-4" />
      </button>
      <output className="w-8 text-center font-semibold tabular-nums">{value}</output>
      <button
        type="button"
        className={btn}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        aria-label="Artır"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}

export function PurchasePanel({ product: p, state, variants, whatsapp }: Props) {
  const [variantId, setVariantId] = useState(
    () => (variants.find((v) => v.stock > 0) ?? variants[0])?.id ?? null,
  );
  const [quantity, setQuantity] = useState(1);
  const add = useCart((s) => s.add);
  const variant = variants.find((v) => v.id === variantId) ?? null;
  const stock = variant ? variant.stock : p.stock;
  const delta = variant?.priceDelta ?? 0;
  const buyable = state === "available" && stock > 0;
  const max = Math.min(stock, 20);

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <Price large price={p.price + delta} oldPrice={p.oldPrice && p.oldPrice + delta} />
        <DiscountTag percent={p.discountPercent} />
        {p.oldPrice && (
          <span className="text-success text-sm">{formatMoney(p.oldPrice - p.price)} qənaət</span>
        )}
      </div>
      {variants.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">
            Variant: <span className="text-muted-foreground font-normal">{variant?.name}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <label
                key={v.id}
                className={cn(
                  "has-focus-visible:outline-accent flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3.5 text-sm has-focus-visible:outline-2",
                  v.id === variantId ? "border-primary bg-primary/15" : "border-input hover:border-accent",
                  v.stock === 0 && "text-muted-foreground line-through",
                )}
              >
                <input
                  type="radio"
                  name="variant"
                  className="sr-only"
                  checked={v.id === variantId}
                  onChange={() => {
                    setVariantId(v.id);
                    setQuantity(1);
                  }}
                />
                {v.colorHex && (
                  <span
                    aria-hidden
                    className="size-4.5 rounded-full border border-white/40"
                    style={{ background: v.colorHex }}
                  />
                )}
                {v.name}
                {v.stock === 0 && <span className="sr-only"> (stokda yoxdur)</span>}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {state === "catalog_only" ? (
        <p className="border-input text-muted-foreground rounded-lg border p-4 text-sm">
          Bu oyun <strong className="text-foreground">kataloq rejimindədir</strong>: satış hüququmuz olmadığı
          üçün sifariş qəbul etmirik. Göstərilən qiymət nümunədir, real qiymətə rəsmi mağazada baxın.
        </p>
      ) : (
        <p className="flex items-center gap-2 text-sm" role="status">
          <span
            aria-hidden
            className={cn(
              "size-2.5 rounded-full",
              !buyable ? "bg-destructive" : stock <= p.lowStockAt ? "bg-warning" : "bg-success",
            )}
          />
          {!buyable ? "Stokda bitib" : stock <= p.lowStockAt ? `Son ${stock} ədəd qalıb` : "Stokda var"}
        </p>
      )}
      {state !== "catalog_only" && (
        <div className="flex flex-wrap gap-3">
          {buyable && <QuantityInput value={quantity} max={max} onChange={setQuantity} label={p.name} />}
          <Button
            size="lg"
            className="h-11.5 min-w-52 grow"
            disabled={!buyable}
            onClick={() => {
              add({ productId: p.id, variantId, quantity });
              notifyAdded(variant ? `${p.name}, ${variant.name}` : p.name);
            }}
          >
            <ShoppingCart aria-hidden /> {buyable ? "Səbətə əlavə et" : "Stokda yoxdur"}
          </Button>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {whatsapp && (
          <Button asChild variant="whatsapp">
            <a
              href={whatsappUrl(
                whatsapp,
                `Salam! Bu məhsul maraqlandırır: ${p.name}${variant ? ` (${variant.name})` : ""}\n${p.url}`,
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon /> WhatsApp-la soruş
            </a>
          </Button>
        )}
        <WishButton withLabel productId={p.id} name={p.name} />
        {!p.game && <CompareButton withLabel productId={p.id} name={p.name} />}
      </div>
    </div>
  );
}
