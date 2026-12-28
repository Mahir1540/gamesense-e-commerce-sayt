import type { Prisma } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { EmptyState } from "@/components/ui/misc";
import { PRODUCT_STATUS } from "@/lib/labels";
import { moneyInput } from "@/lib/money";
import { db } from "@/server/db";
import { ProductTable } from "./product-table";
import { pageOf, Pager, param, withParams, type Search } from "./ui";

const SIZE = 50;

export async function ProductListPage({ kind, search }: { kind: "ACCESSORY" | "GAME"; search: Search }) {
  const base = kind === "GAME" ? "/admin/oyunlar" : "/admin/mehsullar";
  const q = param(search, "q"),
    status = param(search, "status"),
    category = param(search, "kateqoriya"),
    page = pageOf(search);
  const where: Prisma.ProductWhereInput = {
    kind,
    deletedAt: status === "DELETED" ? { not: null } : null,
    ...(status in PRODUCT_STATUS && { status: status as keyof typeof PRODUCT_STATUS }),
    ...(status === "LOW" && { stock: { lte: db.product.fields.lowStockAt } }),
    ...(category && { categoryId: category }),
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { sku: { contains: q, mode: "insensitive" } },
        { brand: { name: { contains: q, mode: "insensitive" } } },
      ],
    }),
  };
  const [total, rows, categories] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * SIZE,
      take: SIZE,
      include: { brand: true, category: true, game: true, _count: { select: { variants: true } } },
    }),
    kind === "GAME"
      ? []
      : db.category.findMany({
          where: { deletedAt: null, art: { not: "game" } },
          orderBy: { sortOrder: "asc" },
        }),
  ]);
  return (
    <>
      <form className="mb-4 flex flex-wrap gap-2" role="search">
        <Input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Ad, SKU və ya brend"
          aria-label="Axtarış"
          className="w-64"
        />
        {categories.length > 0 && (
          <Select name="kateqoriya" defaultValue={category} aria-label="Kateqoriya" className="w-auto">
            <option value="">Bütün kateqoriyalar</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        )}
        <Select name="status" defaultValue={status} aria-label="Status" className="w-auto">
          <option value="">Bütün statuslar</option>
          {Object.entries(PRODUCT_STATUS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
          {kind === "ACCESSORY" && <option value="LOW">Stokda azalan</option>}
          <option value="DELETED">Silinmişlər</option>
        </Select>
        <Button type="submit" variant="secondary">
          Göstər
        </Button>
        <span className="text-muted-foreground self-center text-sm">{total} nəticə</span>
      </form>
      {rows.length === 0 ? (
        <EmptyState title="Nəticə yoxdur" text="Axtarışı və ya filteri dəyişin." />
      ) : (
        <ProductTable
          key={`${q}-${status}-${category}-${page}`}
          base={base}
          rows={rows.map((p) => ({
            id: p.id,
            name: p.name,
            sku: p.sku,
            group: [p.brand?.name, p.category.name].filter(Boolean).join(" / "),
            price: moneyInput(p.price),
            stock: p.stock,
            low: p.stock <= p.lowStockAt,
            variants: p._count.variants,
            status: p.status,
            deleted: Boolean(p.deletedAt),
            game: p.game && { licenseStatus: p.game.licenseStatus, isAvailable: p.game.isAvailable },
          }))}
        />
      )}
      <Pager
        page={page}
        pages={Math.ceil(total / SIZE)}
        href={(n) => withParams(base, search, { sehife: String(n) })}
      />
    </>
  );
}
