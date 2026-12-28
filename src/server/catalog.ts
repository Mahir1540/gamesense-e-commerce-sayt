import "server-only";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { purchaseState } from "@/lib/availability";
import { PAGE_SIZE, type CatalogFilters } from "@/lib/catalog-params";
import type { ArtKind } from "@/lib/labels";
import type { ProductCard } from "@/lib/types";
import { cached } from "./cache";
import { db } from "./db";

export const cardInclude = {
  brand: { select: { name: true } },
  category: { select: { art: true } },
  images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } },
  game: { select: { licenseStatus: true, licenseNote: true, isAvailable: true } },
  _count: { select: { variants: true } },
} satisfies Prisma.ProductInclude;

type CardRow = Prisma.ProductGetPayload<{ include: typeof cardInclude }>;

export const productHref = (p: { kind: "ACCESSORY" | "GAME"; slug: string }) =>
  p.kind === "GAME" ? `/steam-oyunlari/${p.slug}` : `/mehsul/${p.slug}`;

export function toCard(p: CardRow): ProductCard {
  return {
    id: p.id,
    kind: p.kind,
    name: p.name,
    href: productHref(p),
    brand: p.brand?.name ?? null,
    price: p.price,
    oldPrice: p.oldPrice,
    discountPercent: p.discountPercent,
    stock: p.stock,
    lowStock: p.stock > 0 && p.stock <= p.lowStockAt,
    image: p.images[0]?.url ?? null,
    art: p.category.art as ArtKind,
    state: purchaseState(p),
    rating: p.ratingAvg,
    ratingCount: p.ratingCount,
    isNew: p.isNew,
    isBestseller: p.isBestseller,
    hasVariants: p._count.variants > 0,
    short: p.shortDescription,
  };
}

export const visible = { status: "ACTIVE", deletedAt: null } satisfies Prisma.ProductWhereInput;
const has = (q: string) => ({ contains: q, mode: "insensitive" as const });

function searchWhere(q: string): Prisma.ProductWhereInput {
  const words = q.split(/\s+/).filter(Boolean).slice(0, 8);
  return {
    AND: words.map((w) => ({
      OR: [{ name: has(w) }, { sku: has(w) }, { brand: { name: has(w) } }, { category: { name: has(w) } }],
    })),
  };
}

const ORDER: Record<CatalogFilters["sort"], Prisma.ProductOrderByWithRelationInput[]> = {
  populyar: [{ salesCount: "desc" }, { ratingCount: "desc" }, { id: "asc" }],
  yeni: [{ createdAt: "desc" }, { id: "asc" }],
  ucuz: [{ price: "asc" }, { id: "asc" }],
  baha: [{ price: "desc" }, { id: "asc" }],
  endirim: [{ discountPercent: "desc" }, { id: "asc" }],
};

export async function searchProducts(f: CatalogFilters, kind?: "ACCESSORY" | "GAME") {
  const and: Prisma.ProductWhereInput[] = [];
  if (f.q) and.push(searchWhere(f.q));
  if (f.categories.length) and.push({ category: { slug: { in: f.categories } } });
  if (f.brands.length) and.push({ brand: { slug: { in: f.brands } } });
  if (f.colors.length) and.push({ colors: { hasSome: f.colors } });
  if (f.switches.length) and.push({ switchType: { in: f.switches } });
  if (f.sensors.length) and.push({ sensorType: { in: f.sensors } });
  if (f.genres.length) and.push({ game: { genres: { hasEvery: f.genres } } });
  if (f.connectivity.length) and.push({ connectivity: { in: [...f.connectivity, "HYBRID"] } });
  if (f.min != null) and.push({ price: { gte: f.min } });
  if (f.max != null) and.push({ price: { lte: f.max } });
  if (f.dpi != null) and.push({ dpi: { gte: f.dpi } });
  if (f.onSale) and.push({ discountPercent: { gt: 0 } });
  if (f.inStock) {
    and.push(
      { stock: { gt: 0 } },
      {
        OR: [
          { kind: "ACCESSORY" },
          { game: { licenseStatus: { not: "CATALOG_ONLY" }, licenseNote: { not: "" }, isAvailable: true } },
        ],
      },
    );
  }
  const where: Prisma.ProductWhereInput = { ...visible, kind, AND: and };
  const [total, rows] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({
      where,
      include: cardInclude,
      orderBy: ORDER[f.sort],
      skip: (f.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  return { total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)), items: rows.map(toCard) };
}

export interface Facets {
  brands: { slug: string; name: string }[];
  colors: string[];
  switches: string[];
  sensors: string[];
  hasDpi: boolean;
  hasConnectivity: boolean;
}

/** Yalnız seçilmiş kateqoriyada mövcud olan filterlər göstərilir. */
export const getFacets = (categorySlugs: string[]): Promise<Facets> =>
  cached(`facets:${[...categorySlugs].sort().join(",")}`, async () => {
    const rows = await db.product.findMany({
      where: {
        ...visible,
        kind: "ACCESSORY",
        ...(categorySlugs.length && { category: { slug: { in: categorySlugs } } }),
      },
      select: {
        colors: true,
        switchType: true,
        sensorType: true,
        dpi: true,
        connectivity: true,
        brand: { select: { slug: true, name: true, sortOrder: true } },
      },
    });
    const uniq = (list: (string | null)[]) =>
      [...new Set(list.filter((v): v is string => Boolean(v)))].sort((a, b) => a.localeCompare(b, "az"));
    const brands = new Map(rows.flatMap((r) => (r.brand ? [[r.brand.slug, r.brand] as const] : [])));
    return {
      brands: [...brands.values()]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map(({ slug, name }) => ({ slug, name })),
      colors: uniq(rows.flatMap((r) => r.colors)),
      switches: uniq(rows.map((r) => r.switchType)),
      sensors: uniq(rows.map((r) => r.sensorType)),
      hasDpi: rows.some((r) => r.dpi),
      hasConnectivity: rows.some((r) => r.connectivity),
    };
  });

const activeRow = { isActive: true, deletedAt: null };

export const getNav = cache(() =>
  cached("nav", async () => {
    const [categories, brands] = await Promise.all([
      db.category.findMany({
        where: activeRow,
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
          art: true,
          description: true,
          imageUrl: true,
          _count: { select: { products: { where: visible } } },
        },
      }),
      db.brand.findMany({
        where: activeRow,
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true, slug: true, logoUrl: true },
      }),
    ]);
    return {
      categories: categories.map((c) => ({
        ...c,
        art: c.art as ArtKind,
        href: c.art === "game" ? "/steam-oyunlari" : `/kateqoriya/${c.slug}`,
      })),
      brands,
    };
  }),
);
export type NavCategory = Awaited<ReturnType<typeof getNav>>["categories"][number];

export async function activeBanners(placement: "HERO" | "CAMPAIGN" | "TOPBAR") {
  const rows = await cached(`banners:${placement}`, () =>
    db.banner.findMany({ where: { ...activeRow, placement }, orderBy: { sortOrder: "asc" } }),
  );
  // Keşdən sonra tarixlər mətn kimi gəlir.
  const now = Date.now();
  return rows.filter(
    (b) =>
      (!b.startsAt || new Date(b.startsAt).getTime() <= now) &&
      (!b.endsAt || new Date(b.endsAt).getTime() >= now),
  );
}

type HomeList = "WEEKLY" | "BESTSELLERS" | "NEW_ARRIVALS" | "BUNDLES" | "STEAM" | "CAMPAIGNS";
const HOME_QUERY: Record<HomeList, Pick<Prisma.ProductFindManyArgs, "where" | "orderBy">> = {
  WEEKLY: { where: { isFeatured: true, kind: "ACCESSORY" }, orderBy: { updatedAt: "desc" } },
  BESTSELLERS: { where: { isBestseller: true, kind: "ACCESSORY" }, orderBy: { salesCount: "desc" } },
  NEW_ARRIVALS: { where: { isNew: true, kind: "ACCESSORY" }, orderBy: { createdAt: "desc" } },
  BUNDLES: { where: { category: { art: "set" } }, orderBy: { price: "desc" } },
  STEAM: { where: { kind: "GAME" }, orderBy: [{ isFeatured: "desc" }, { salesCount: "desc" }] },
  CAMPAIGNS: { where: { isCampaign: true }, orderBy: { discountPercent: "desc" } },
};

export const getHome = () =>
  cached("home", async () => {
    const sections = await db.homeSection.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    return Promise.all(
      sections.map(async (s) => {
        if (!(s.type in HOME_QUERY)) return { ...s, products: [] as ProductCard[] };
        const q = HOME_QUERY[s.type as HomeList];
        const rows = await db.product.findMany({
          where: { ...visible, ...q.where },
          orderBy: q.orderBy,
          take: s.itemLimit,
          include: cardInclude,
        });
        return { ...s, products: rows.map(toCard) };
      }),
    );
  });

export const getProduct = cache((slug: string, kind: "ACCESSORY" | "GAME") =>
  db.product.findFirst({
    where: { ...visible, slug, kind },
    include: {
      brand: true,
      category: true,
      game: true,
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: { sortOrder: "asc" } },
      reviews: {
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        take: 30,
        include: { user: { select: { name: true } } },
      },
    },
  }),
);
export type FullProduct = NonNullable<Awaited<ReturnType<typeof getProduct>>>;

export async function similarProducts(p: Pick<FullProduct, "id" | "categoryId" | "kind" | "game">) {
  const rows = await db.product.findMany({
    where: {
      ...visible,
      id: { not: p.id },
      categoryId: p.categoryId,
      ...(p.game && { game: { genres: { hasSome: p.game.genres } } }),
    },
    include: cardInclude,
    orderBy: { salesCount: "desc" },
    take: 4,
  });
  return rows.map(toCard);
}

/** Verilən id sırasını saxlayır. */
export async function cardsByIds(ids: string[]) {
  const rows = await db.product.findMany({ where: { ...visible, id: { in: ids } }, include: cardInclude });
  const byId = new Map(rows.map((r) => [r.id, toCard(r)]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}

export async function suggest(q: string) {
  const rows = await db.product.findMany({
    where: { ...visible, ...searchWhere(q) },
    include: cardInclude,
    orderBy: { salesCount: "desc" },
    take: 6,
  });
  return rows.map(toCard);
}
