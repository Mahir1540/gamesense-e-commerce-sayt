import type { ArtKind } from "./labels";
import type { PurchaseState } from "./availability";
import type { Totals } from "./pricing";

export interface ProductCard {
  id: string;
  kind: "ACCESSORY" | "GAME";
  name: string;
  href: string;
  brand: string | null;
  price: number;
  oldPrice: number | null;
  discountPercent: number;
  stock: number;
  lowStock: boolean;
  image: string | null;
  art: ArtKind;
  state: PurchaseState;
  rating: number;
  ratingCount: number;
  isNew: boolean;
  isBestseller: boolean;
  hasVariants: boolean;
  short: string;
}

export interface QuoteLine {
  key: string;
  productId: string;
  variantId: string | null;
  name: string;
  variantName: string | null;
  href: string;
  image: string | null;
  art: ArtKind;
  unitPrice: number;
  quantity: number;
  maxQuantity: number;
  problem: string | null;
}

export interface Quote {
  lines: QuoteLine[];
  totals: Totals;
  requiresShipping: boolean;
  coupon: { code: string; error: string | null } | null;
  deliveryMethods: {
    code: string;
    name: string;
    price: number;
    freeFrom: number | null;
    eta: string;
    needsAddress: boolean;
  }[];
  deliveryCode: string;
  payments: { code: string; label: string; description: string }[];
}
