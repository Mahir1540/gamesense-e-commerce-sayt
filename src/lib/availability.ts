export type PurchaseState = "available" | "out_of_stock" | "catalog_only" | "unavailable";

export interface PurchasableInput {
  kind: "ACCESSORY" | "GAME";
  status: "DRAFT" | "ACTIVE" | "ARCHIVED";
  stock: number;
  game?: {
    licenseStatus: "CATALOG_ONLY" | "LICENSED_KEY" | "OFFICIAL_GIFT";
    licenseNote: string;
    isAvailable: boolean;
  } | null;
}

/**
 * Məhsulun satıla bilib-bilmədiyini müəyyən edən yeganə yer.
 * Satış hüququ təsdiqlənməyən oyun heç vaxt sifariş edilə bilməz.
 */
export function purchaseState(p: PurchasableInput): PurchaseState {
  if (p.status !== "ACTIVE") return "unavailable";
  if (p.kind === "GAME") {
    if (!p.game || p.game.licenseStatus === "CATALOG_ONLY" || !p.game.licenseNote.trim())
      return "catalog_only";
    if (!p.game.isAvailable) return "out_of_stock";
  }
  return p.stock > 0 ? "available" : "out_of_stock";
}
