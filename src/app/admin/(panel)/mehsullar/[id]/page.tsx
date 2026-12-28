import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { PageHead } from "@/components/admin/ui";
import { moneyInput } from "@/lib/money";
import type { ProductForm as Form } from "@/lib/schemas";
import { parseSpecs } from "@/lib/specs";
import { requireAdminPage } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Məhsul" };

const EMPTY: Form = {
  name: "",
  slug: "",
  sku: "",
  status: "DRAFT",
  price: "",
  oldPrice: "",
  stock: "0",
  lowStockAt: "5",
  shortDescription: "",
  description: "",
  isFeatured: false,
  isBestseller: false,
  isNew: true,
  isCampaign: false,
  seoTitle: "",
  seoDescription: "",
  images: [],
  brandId: "",
  categoryId: "",
  colors: [],
  switchType: "",
  sensorType: "",
  dpi: "",
  connectivity: "",
  warrantyMonths: "0",
  specs: [],
  variants: [],
};

/** "yeni" id-si boş forma açır. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const isNew = id === "yeni";
  const [p, brands, categories] = await Promise.all([
    isNew
      ? null
      : db.product.findFirst({
          where: { id, kind: "ACCESSORY" },
          include: { images: { orderBy: { sortOrder: "asc" } }, variants: { orderBy: { sortOrder: "asc" } } },
        }),
    db.brand.findMany({
      where: { deletedAt: null },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
    db.category.findMany({
      where: { deletedAt: null, art: { not: "game" } },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
  ]);
  if (!isNew && !p) notFound();
  const defaults: Form = p
    ? {
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        status: p.status,
        price: moneyInput(p.price),
        oldPrice: moneyInput(p.oldPrice),
        stock: String(p.stock),
        lowStockAt: String(p.lowStockAt),
        shortDescription: p.shortDescription,
        description: p.description,
        isFeatured: p.isFeatured,
        isBestseller: p.isBestseller,
        isNew: p.isNew,
        isCampaign: p.isCampaign,
        seoTitle: p.seoTitle ?? "",
        seoDescription: p.seoDescription ?? "",
        images: p.images.map(({ url, alt }) => ({ url, alt })),
        brandId: p.brandId ?? "",
        categoryId: p.categoryId,
        colors: p.colors,
        switchType: p.switchType ?? "",
        sensorType: p.sensorType ?? "",
        dpi: String(p.dpi ?? ""),
        connectivity: p.connectivity ?? "",
        warrantyMonths: String(p.warrantyMonths),
        specs: parseSpecs(p.specs),
        variants: p.variants.map((v) => ({
          id: v.id,
          name: v.name,
          sku: v.sku,
          colorHex: v.colorHex ?? "",
          priceDelta: (v.priceDelta / 100).toFixed(2),
          stock: String(v.stock),
        })),
      }
    : EMPTY;
  return (
    <>
      <PageHead title={p?.name ?? "Yeni məhsul"} />
      <ProductForm
        id={p?.id ?? null}
        defaults={defaults}
        brands={brands}
        categories={categories}
        baseline={
          p && { stock: p.stock, variants: Object.fromEntries(p.variants.map((v) => [v.id, v.stock])) }
        }
      />
    </>
  );
}
