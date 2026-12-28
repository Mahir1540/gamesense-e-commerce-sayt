import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { parseCsv, toCsv } from "@/lib/csv";
import { discountPercent, moneyInput, parseMoney } from "@/lib/money";
import { productSchema, type GameData, type ProductData } from "@/lib/schemas";
import { parseSpecs } from "@/lib/specs";
import { slugify } from "@/lib/utils";
import { db } from "./db";
import { AppError } from "./errors";

type Tx = Prisma.TransactionClient;
/** Forma açılanda görünən stok. Admin toxunmayıbsa, bu müddətdə gələn sifarişlərin azaltdığı stok pozulmur. */
export interface StockBaseline {
  stock: number;
  variants: Record<string, number>;
}

function common(d: ProductData | GameData) {
  return {
    name: d.name,
    slug: d.slug || slugify(d.name),
    sku: d.sku,
    status: d.status,
    price: d.price,
    oldPrice: d.oldPrice,
    discountPercent: discountPercent(d.price, d.oldPrice),
    shortDescription: d.shortDescription,
    description: d.description,
    isFeatured: d.isFeatured,
    isBestseller: d.isBestseller,
    isNew: d.isNew,
    isCampaign: d.isCampaign,
    seoTitle: d.seoTitle || null,
    seoDescription: d.seoDescription || null,
  };
}

const imageRows = (d: Pick<ProductData, "images">) =>
  d.images.map((i, n) => ({ url: i.url, alt: i.alt, sortOrder: n }));

async function audited(tx: Tx, id: string) {
  return tx.product.findUniqueOrThrow({
    where: { id },
    select: { price: true, oldPrice: true, stock: true, status: true, name: true },
  });
}
export type Changes = Record<string, [unknown, unknown]>;
function diff(before: Record<string, unknown>, after: Record<string, unknown>): Changes {
  return Object.fromEntries(
    Object.keys(after)
      .filter((k) => before[k] !== after[k])
      .map((k) => [k, [before[k], after[k]]]),
  );
}

export async function saveProduct(
  id: string | null,
  d: ProductData,
  baseline: StockBaseline | null,
  tx: Tx = db,
) {
  const fields = {
    ...common(d),
    brandId: d.brandId || null,
    categoryId: d.categoryId,
    lowStockAt: d.lowStockAt,
    colors: d.colors,
    switchType: d.switchType || null,
    sensorType: d.sensorType || null,
    dpi: d.dpi,
    connectivity: d.connectivity || null,
    warrantyMonths: d.warrantyMonths,
    specs: d.specs,
  };
  if (!id) {
    const stock = d.variants.length ? d.variants.reduce((s, v) => s + v.stock, 0) : d.stock;
    const created = await tx.product.create({
      data: {
        ...fields,
        stock,
        images: { create: imageRows(d) },
        variants: {
          create: d.variants.map((v, n) => ({
            name: v.name,
            sku: v.sku,
            priceDelta: v.priceDelta,
            stock: v.stock,
            colorHex: v.colorHex || null,
            sortOrder: n,
          })),
        },
      },
    });
    return { id: created.id, name: created.name, changes: {} as Changes };
  }
  const before = await audited(tx, id);
  const existing = new Set(
    (await tx.productVariant.findMany({ where: { productId: id }, select: { id: true } })).map((v) => v.id),
  );
  const keep = d.variants.flatMap((v) => (v.id && existing.has(v.id) ? [v.id] : []));
  await tx.productVariant.deleteMany({ where: { productId: id, id: { notIn: keep } } });
  for (const [n, { id: vid, colorHex, stock, ...v }] of d.variants.entries()) {
    const data = { ...v, colorHex: colorHex || null, sortOrder: n };
    if (vid && existing.has(vid))
      await tx.productVariant.update({
        where: { id: vid },
        data: { ...data, ...(baseline?.variants[vid] !== stock && { stock }) },
      });
    else await tx.productVariant.create({ data: { ...data, stock, productId: id } });
  }
  const variantStock = d.variants.length
    ? ((await tx.productVariant.aggregate({ where: { productId: id }, _sum: { stock: true } }))._sum.stock ??
      0)
    : null;
  await tx.product.update({
    where: { id },
    data: {
      ...fields,
      ...(variantStock !== null
        ? { stock: variantStock }
        : baseline?.stock !== d.stock && { stock: d.stock }),
      images: { deleteMany: {}, create: imageRows(d) },
    },
  });
  return { id, name: d.name, changes: diff(before, await audited(tx, id)) };
}

export async function saveGame(id: string | null, d: GameData, baseline: StockBaseline | null) {
  return db.$transaction(async (tx) => {
    const category = await tx.category.findFirst({
      where: { art: "game", deletedAt: null },
      select: { id: true },
    });
    if (!category) throw new AppError("“Oyun” illüstrasiyalı kateqoriya yoxdur. Əvvəlcə onu yaradın.", 409);
    const game = {
      developer: d.developer,
      publisher: d.publisher,
      releaseDate: d.releaseDate,
      genres: d.genres,
      platforms: d.platforms,
      languages: d.languages,
      steamAppId: d.steamAppId,
      steamUrl: d.steamUrl || null,
      licenseStatus: d.licenseStatus,
      licenseNote: d.licenseNote,
      isAvailable: d.isAvailable,
    };
    const fields = { ...common(d), categoryId: category.id };
    if (!id) {
      const created = await tx.product.create({
        data: {
          ...fields,
          kind: "GAME",
          stock: d.stock,
          images: { create: imageRows(d) },
          game: { create: game },
        },
      });
      return { id: created.id, name: created.name, changes: {} as Changes };
    }
    const before = await audited(tx, id);
    const oldGame = await tx.gameDetails.findUniqueOrThrow({
      where: { productId: id },
      select: { licenseStatus: true, licenseNote: true, isAvailable: true },
    });
    await tx.product.update({
      where: { id },
      data: {
        ...fields,
        ...(baseline?.stock !== d.stock && { stock: d.stock }),
        images: { deleteMany: {}, create: imageRows(d) },
        game: { update: game },
      },
    });
    return {
      id,
      name: d.name,
      changes: {
        ...diff(before, await audited(tx, id)),
        ...diff(oldGame, {
          licenseStatus: d.licenseStatus,
          licenseNote: d.licenseNote,
          isAvailable: d.isAvailable,
        }),
      },
    };
  });
}

export type BulkOp = "price_percent" | "price_set" | "stock_set" | "stock_add" | "status" | "delete";

export async function bulkUpdate(
  ids: string[],
  op: BulkOp,
  value: string,
): Promise<{ updated: number; skipped: number }> {
  return db.$transaction(
    async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: ids }, deletedAt: null },
        select: { id: true, price: true, oldPrice: true, _count: { select: { variants: true } } },
      });
      const num = Number(value.replace(",", "."));
      let updated = 0;
      if (op === "status") {
        if (value !== "ACTIVE" && value !== "DRAFT" && value !== "ARCHIVED")
          throw new AppError("Status yanlışdır.");
        updated = (
          await tx.product.updateMany({
            where: { id: { in: products.map((p) => p.id) } },
            data: { status: value },
          })
        ).count;
      } else if (op === "delete") {
        updated = (
          await tx.product.updateMany({
            where: { id: { in: products.map((p) => p.id) } },
            data: { deletedAt: new Date() },
          })
        ).count;
      } else if (op === "price_percent" || op === "price_set") {
        const fixed = op === "price_set" ? parseMoney(value) : null;
        if (
          op === "price_set"
            ? fixed === null
            : !Number.isFinite(num) || value.trim() === "" || num < -90 || num > 500
        )
          throw new AppError(
            op === "price_set" ? "Düzgün qiymət yazın, məs. 129.90" : "Faiz −90 ilə 500 arası olmalıdır.",
          );
        for (const p of products) {
          const price = fixed ?? Math.max(1, Math.round((p.price * (100 + num)) / 100));
          // Yeni qiymət köhnədən aşağı deyilsə, köhnə qiymət və endirim silinir.
          const oldPrice = p.oldPrice && p.oldPrice > price ? p.oldPrice : null;
          await tx.product.update({
            where: { id: p.id },
            data: { price, oldPrice, discountPercent: discountPercent(price, oldPrice) },
          });
          updated++;
        }
      } else {
        if (!/^-?\d+$/.test(value.trim()) || Math.abs(num) > 100_000 || (op === "stock_set" && num < 0))
          throw new AppError("Stok üçün tam ədəd yazın.");
        // Variantlı məhsulun stoku variantların cəmidir, ona görə burada dəyişdirilmir.
        for (const p of products.filter((x) => !x._count.variants)) {
          if (op === "stock_set") await tx.product.update({ where: { id: p.id }, data: { stock: num } });
          else
            await tx.$executeRaw`UPDATE "Product" SET "stock" = GREATEST(0, "stock" + ${num}::int) WHERE "id" = ${p.id}`;
          updated++;
        }
      }
      return { updated, skipped: ids.length - updated };
    },
    { timeout: 30_000 },
  );
}

/* ── CSV ───────────────────────────────────────────────── */
const FLAGS = ["isFeatured", "isBestseller", "isNew", "isCampaign"] as const;
export const CSV_COLUMNS = [
  "sku",
  "name",
  "slug",
  "brand",
  "category",
  "price",
  "oldPrice",
  "stock",
  "status",
  "shortDescription",
  "description",
  "colors",
  "switchType",
  "sensorType",
  "dpi",
  "connectivity",
  "warrantyMonths",
  "specs",
  "images",
  ...FLAGS,
  "seoTitle",
  "seoDescription",
] as const;

export async function exportProducts(): Promise<string> {
  const rows = await db.product.findMany({
    where: { kind: "ACCESSORY", deletedAt: null },
    orderBy: { createdAt: "asc" },
    include: { brand: true, category: true, images: { orderBy: { sortOrder: "asc" } } },
  });
  return toCsv(
    CSV_COLUMNS,
    rows.map((p) => ({
      ...p,
      brand: p.brand?.slug,
      category: p.category.slug,
      price: moneyInput(p.price),
      oldPrice: moneyInput(p.oldPrice),
      colors: p.colors.join("|"),
      specs: parseSpecs(p.specs)
        .map((s) => `${s.label}: ${s.value}`)
        .join("|"),
      images: p.images.map((i) => i.url).join("|"),
      ...Object.fromEntries(FLAGS.map((f) => [f, p[f] ? 1 : 0])),
    })),
  );
}

const list = (v: string | undefined) =>
  (v ?? "")
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * SKU üzrə yaradır və ya yeniləyir. Bir sətir belə səhvdirsə, heç nə yazılmır.
 * Faylda olmayan sütunlar mövcud məhsulda dəyişmir.
 */
export async function importProducts(
  text: string,
): Promise<{ created: number; updated: number; errors: string[] }> {
  const rows = parseCsv(text);
  if (!rows.length) throw new AppError("Faylda məhsul sətri yoxdur.");
  if (rows.length > 1000) throw new AppError("Bir dəfəyə ən çox 1000 sətir.");
  const [brands, categories, existing] = await Promise.all([
    db.brand.findMany({ where: { deletedAt: null } }),
    db.category.findMany({ where: { deletedAt: null } }),
    db.product.findMany({
      where: { sku: { in: rows.map((r) => r.sku ?? "") } },
      include: { variants: true, brand: true, category: true, images: { orderBy: { sortOrder: "asc" } } },
    }),
  ]);
  const bySku = new Map(existing.map((p) => [p.sku, p]));
  const errors: string[] = [];
  const seen = new Set<string>();
  const ready: { id: string | null; data: ProductData; stock: StockBaseline | null }[] = [];

  rows.forEach((r, i) => {
    const line = `Sətir ${i + 2}${r.sku ? ` (${r.sku})` : ""}`;
    const old = bySku.get(r.sku ?? "");
    if (r.sku && seen.has(r.sku)) return void errors.push(`${line}: SKU faylda təkrarlanır`);
    if (r.sku) seen.add(r.sku);
    if (old?.kind === "GAME")
      return void errors.push(`${line}: oyunlar CSV ilə yox, Steam bölməsindən idarə olunur`);
    if (old?.deletedAt) return void errors.push(`${line}: məhsul silinib, əvvəlcə bərpa edin`);
    const pick = (key: string, fallback: string) => r[key] ?? fallback;
    const brandKey = pick("brand", old?.brand?.slug ?? "");
    const categoryKey = pick("category", old?.category.slug ?? "");
    const brand = brands.find((b) => b.slug === brandKey || b.name === brandKey);
    const category = categories.find((c) => c.slug === categoryKey || c.name === categoryKey);
    if (brandKey && !brand) return void errors.push(`${line}: “${brandKey}” brendi yoxdur`);
    if (!category || category.art === "game")
      return void errors.push(`${line}: “${categoryKey}” kateqoriyası uyğun deyil`);
    const parsed = productSchema.safeParse({
      sku: r.sku ?? "",
      name: pick("name", old?.name ?? ""),
      slug: pick("slug", old?.slug ?? ""),
      status: pick("status", old?.status ?? "DRAFT") || "DRAFT",
      brandId: brand?.id ?? "",
      categoryId: category.id,
      price: pick("price", moneyInput(old?.price)),
      oldPrice: pick("oldPrice", moneyInput(old?.oldPrice)),
      stock: pick("stock", String(old?.stock ?? 0)) || "0",
      lowStockAt: String(old?.lowStockAt ?? 5),
      shortDescription: pick("shortDescription", old?.shortDescription ?? ""),
      description: pick("description", old?.description ?? ""),
      colors: r.colors === undefined ? (old?.colors ?? []) : list(r.colors),
      switchType: pick("switchType", old?.switchType ?? ""),
      sensorType: pick("sensorType", old?.sensorType ?? ""),
      dpi: pick("dpi", String(old?.dpi ?? "")),
      connectivity: pick("connectivity", old?.connectivity ?? ""),
      warrantyMonths: pick("warrantyMonths", String(old?.warrantyMonths ?? 0)) || "0",
      specs:
        r.specs === undefined
          ? parseSpecs(old?.specs)
          : list(r.specs).map((s) => {
              const at = s.indexOf(":");
              return {
                label: s.slice(0, at === -1 ? undefined : at).trim(),
                value: at === -1 ? "" : s.slice(at + 1).trim(),
              };
            }),
      images:
        r.images === undefined
          ? (old?.images ?? []).map(({ url, alt }) => ({ url, alt }))
          : list(r.images).map((url) => ({ url, alt: old?.images.find((x) => x.url === url)?.alt ?? "" })),
      ...Object.fromEntries(
        FLAGS.map((f) => [
          f,
          r[f] === undefined ? (old?.[f] ?? false) : ["1", "true", "bəli"].includes(r[f].toLowerCase()),
        ]),
      ),
      seoTitle: pick("seoTitle", old?.seoTitle ?? ""),
      seoDescription: pick("seoDescription", old?.seoDescription ?? ""),
      variants: (old?.variants ?? [])
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((v) => ({
          id: v.id,
          name: v.name,
          sku: v.sku,
          colorHex: v.colorHex ?? "",
          priceDelta: (v.priceDelta / 100).toFixed(2),
          stock: String(v.stock),
        })),
    });
    if (!parsed.success)
      return void errors.push(
        `${line}: ${parsed.error.issues.map((x) => `${x.path.join(".")}: ${x.message}`).join("; ")}`,
      );
    ready.push({
      id: old?.id ?? null,
      data: parsed.data,
      stock: old
        ? { stock: old.stock, variants: Object.fromEntries(old.variants.map((v) => [v.id, v.stock])) }
        : null,
    });
  });

  if (errors.length) return { created: 0, updated: 0, errors: errors.slice(0, 50) };
  await db.$transaction(
    async (tx) => {
      for (const r of ready) await saveProduct(r.id, r.data, r.stock, tx);
    },
    { timeout: 60_000 },
  );
  return {
    created: ready.filter((r) => !r.id).length,
    updated: ready.filter((r) => r.id).length,
    errors: [],
  };
}
