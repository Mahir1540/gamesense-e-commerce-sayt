import { describe, expect, it } from "vitest";
import { purchaseState, type PurchasableInput } from "@/lib/availability";

const game: PurchasableInput = {
  kind: "GAME",
  status: "ACTIVE",
  stock: 10,
  game: { licenseStatus: "LICENSED_KEY", licenseNote: "Müqavilə 12/2026", isAvailable: true },
};

describe("satış icazəsi", () => {
  it("lisenziyalı oyun satılır", () => expect(purchaseState(game)).toBe("available"));
  it("kataloq oyunu stoku olsa belə satılmır", () =>
    expect(purchaseState({ ...game, game: { ...game.game!, licenseStatus: "CATALOG_ONLY" } })).toBe(
      "catalog_only",
    ));
  it("istinadsız lisenziya satışa icazə vermir", () =>
    expect(purchaseState({ ...game, game: { ...game.game!, licenseNote: "  " } })).toBe("catalog_only"));
  it("oyun məlumatı yoxdursa satılmır", () =>
    expect(purchaseState({ ...game, game: null })).toBe("catalog_only"));
  it("mövcudluq bağlıdırsa satılmır", () =>
    expect(purchaseState({ ...game, game: { ...game.game!, isAvailable: false } })).toBe("out_of_stock"));
  it("arxivdəki və stoksuz aksesuar satılmır", () => {
    expect(purchaseState({ kind: "ACCESSORY", status: "ARCHIVED", stock: 5 })).toBe("unavailable");
    expect(purchaseState({ kind: "ACCESSORY", status: "ACTIVE", stock: 0 })).toBe("out_of_stock");
  });
});
