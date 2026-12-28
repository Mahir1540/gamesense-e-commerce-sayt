import { describe, expect, it } from "vitest";
import { parseCatalogParams } from "@/lib/catalog-params";
import { parseCsv, toCsv } from "@/lib/csv";
import { normalizePhone } from "@/lib/phone";
import { bannerSchema, couponSchema, gameSchema, productSchema } from "@/lib/schemas";
import { formatDate, isInternalPath, slugify } from "@/lib/utils";

describe("csv", () => {
  it("dırnaq, vergül və yeni sətri itkisiz qaytarır", () => {
    const rows = [{ sku: "A-1", name: 'Maus "Pro", qara\nsətir' }];
    expect(parseCsv(toCsv(["sku", "name"], rows))).toEqual(rows);
  });
  it("Excel-in ; ayırıcısını tanıyır", () =>
    expect(parseCsv("sku;price\r\nA;12,50\r\n")).toEqual([{ sku: "A", price: "12,50" }]));
  it("düstur inyeksiyasını zərərsizləşdirir", () =>
    expect(toCsv(["a"], [{ a: "=CMD()" }])).toContain("'=CMD()"));
});

describe("köməkçilər", () => {
  it("Azərbaycan hərflərindən slug", () =>
    expect(slugify("Kabel və Adapterlər İşıqlı Ğ")).toBe("kabel-ve-adapterler-isiqli-g"));
  it.each(["050 123 45 67", "+994501234567", "994 50 123-45-67", "501234567"])("telefon: %s", (p) =>
    expect(normalizePhone(p)).toBe("+994501234567"),
  );
  it("yanlış telefon", () => expect(normalizePhone("12345")).toBeNull());
  it("tarix Bakı vaxtı ilə", () =>
    expect(formatDate("2026-01-31T21:30:00Z", true)).toBe("1 fevral 2026, 01:30"));
  it("açıq yönləndirməyə icazə vermir", () => {
    expect(isInternalPath("/hesab")).toBe(true);
    for (const bad of ["//evil.com", "/\\evil.com", "https://evil.com", undefined])
      expect(isInternalPath(bad)).toBe(false);
  });
});

describe("filter parametrləri", () => {
  it("yanlış dəyərləri nəzərə almır", () => {
    const f = parseCatalogParams({
      sehife: "-3",
      sirala: "drop table",
      dpi: "abc",
      janr: ["RPG", "Yoxdur"],
      min: "x",
      max: "200",
      baglanti: "simsiz",
    });
    expect(f).toMatchObject({
      page: 1,
      sort: "populyar",
      dpi: null,
      genres: ["RPG"],
      min: null,
      max: 20000,
      connectivity: ["WIRELESS"],
    });
  });
});

describe("sxemlər", () => {
  const base = {
    name: "X",
    slug: "",
    sku: "X1",
    status: "ACTIVE",
    price: "10",
    oldPrice: "",
    stock: "1",
    shortDescription: "",
    description: "",
    isFeatured: false,
    isBestseller: false,
    isNew: false,
    isCampaign: false,
    seoTitle: "",
    seoDescription: "",
    images: [],
  };
  const game = {
    ...base,
    developer: "Dev",
    publisher: "Pub",
    releaseDate: "2020-01-01",
    genres: ["RPG"],
    platforms: ["Windows"],
    languages: [],
    steamAppId: "",
    steamUrl: "",
    licenseStatus: "LICENSED_KEY",
    licenseNote: "",
    isAvailable: true,
  };
  it("satış hüququ istinadı olmadan lisenziya qəbul edilmir", () => {
    expect(gameSchema.safeParse(game).error?.issues[0]?.path).toEqual(["licenseNote"]);
    expect(gameSchema.safeParse({ ...game, licenseNote: "Müqavilə 5" }).success).toBe(true);
  });
  it("yalnız rəsmi Steam linki", () =>
    expect(
      gameSchema.safeParse({ ...game, licenseNote: "Müqavilə 5", steamUrl: "https://steam.evil.com/app/1" })
        .success,
    ).toBe(false));
  it("köhnə qiymət yenidən böyük olmalıdır", () => {
    const p = {
      ...base,
      brandId: "",
      categoryId: "c",
      lowStockAt: "5",
      colors: [],
      switchType: "",
      sensorType: "",
      dpi: "",
      connectivity: "",
      warrantyMonths: "0",
      specs: [],
      variants: [],
    };
    expect(productSchema.safeParse({ ...p, oldPrice: "9" }).success).toBe(false);
    expect(productSchema.safeParse({ ...p, oldPrice: "12" }).success).toBe(true);
  });
  it("faiz kuponu 1–100 arası olmalıdır", () => {
    const c = {
      code: "yay",
      type: "PERCENT",
      value: "150",
      minSubtotal: "",
      usageLimit: "",
      startsAt: "",
      endsAt: "",
      isActive: true,
    };
    expect(couponSchema.safeParse(c).success).toBe(false);
    expect(couponSchema.parse({ ...c, value: "15" }).code).toBe("YAY");
  });
  it("javascript: linki rədd edilir", () => {
    const b = {
      placement: "HERO",
      title: "T",
      subtitle: "",
      ctaText: "",
      ctaHref: "javascript:alert(1)",
      imageUrl: "",
      sortOrder: "0",
      startsAt: "",
      endsAt: "",
      isActive: true,
    };
    expect(bannerSchema.safeParse(b).success).toBe(false);
  });
});
