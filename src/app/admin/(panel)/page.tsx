import Link from "next/link";
import { PageHead, Panel, Table } from "@/components/admin/ui";
import { StatusBadge } from "@/components/store/order-view";
import { ORDER_STATUS } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { requireAdminPage } from "@/server/auth";
import { db } from "@/server/db";

async function loadStats() {
  const earned = {
    status: { not: "CANCELLED" as const },
    OR: [{ status: "DELIVERED" as const }, { paymentStatus: "PAID" as const }],
  };
  // Bakı vaxtı ilə ayın əvvəli
  const baku = new Date(Date.now() + 4 * 3600_000);
  const monthStart = new Date(Date.UTC(baku.getUTCFullYear(), baku.getUTCMonth(), 1) - 4 * 3600_000);
  const [products, games, orders, fresh, total, month, low, sold, recent] = await Promise.all([
    db.product.count({ where: { deletedAt: null, kind: "ACCESSORY" } }),
    db.product.count({ where: { deletedAt: null, kind: "GAME" } }),
    db.order.count(),
    db.order.count({ where: { status: "NEW" } }),
    db.order.aggregate({ where: earned, _sum: { total: true } }),
    db.order.aggregate({ where: { ...earned, createdAt: { gte: monthStart } }, _sum: { total: true } }),
    db.product.findMany({
      where: {
        deletedAt: null,
        status: "ACTIVE",
        kind: "ACCESSORY",
        stock: { lte: db.product.fields.lowStockAt },
      },
      orderBy: { stock: "asc" },
      take: 8,
      select: { id: true, name: true, stock: true, sku: true },
    }),
    db.orderItem.groupBy({
      by: ["productId", "name"],
      where: { order: { status: { not: "CANCELLED" } } },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 8,
    }),
    db.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { id: true, number: true, customerName: true, total: true, status: true, createdAt: true },
    }),
  ]);
  return {
    products,
    games,
    orders,
    fresh,
    total: total._sum.total ?? 0,
    month: month._sum.total ?? 0,
    low,
    sold,
    recent,
  };
}

export default async function Page() {
  await requireAdminPage();
  const s = await loadStats();
  const tiles = [
    {
      label: "Yeni sifariş",
      value: s.fresh,
      note: `cəmi ${s.orders} sifariş`,
      href: "/admin/sifarisler?status=NEW",
    },
    {
      label: "Bu ayın gəliri",
      value: formatMoney(s.month),
      note: `ümumi ${formatMoney(s.total)}`,
      href: "/admin/sifarisler?status=DELIVERED",
    },
    { label: "Məhsul", value: s.products, note: `və ${s.games} oyun`, href: "/admin/mehsullar" },
  ];
  return (
    <>
      <PageHead title="İcmal" text="Gəlirə yalnız çatdırılmış və ya ödənilmiş sifarişlər daxildir." />
      <ul className="mb-5 grid gap-4 sm:grid-cols-3">
        {tiles.map((t) => (
          <li key={t.label}>
            <Link href={t.href} className="bg-card hover:border-primary block rounded-xl border p-5">
              <span className="text-muted-foreground text-sm">{t.label}</span>
              <span className="display mt-1 block text-3xl tabular-nums">{t.value}</span>
              <span className="text-muted-foreground mt-1 block text-sm">{t.note}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="grid items-start gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div>
          <h2 className="mb-3 font-semibold">Son sifarişlər</h2>
          {s.recent.length === 0 ? (
            <Panel>
              <p className="text-muted-foreground text-sm">Hələ sifariş yoxdur.</p>
            </Panel>
          ) : (
            <Table head={["Nömrə", "Müştəri", "Məbləğ", "Status", "Tarix"]}>
              {s.recent.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link
                      href={`/admin/sifarisler/${o.id}`}
                      className="text-accent font-medium hover:underline"
                    >
                      {o.number}
                    </Link>
                  </td>
                  <td>{o.customerName}</td>
                  <td className="tabular-nums">{formatMoney(o.total)}</td>
                  <td>
                    <StatusBadge status={o.status} />
                    <span className="sr-only">{ORDER_STATUS[o.status]}</span>
                  </td>
                  <td className="text-muted-foreground whitespace-nowrap">{formatDate(o.createdAt, true)}</td>
                </tr>
              ))}
            </Table>
          )}
        </div>
        <div className="grid gap-5">
          <Panel title="Stokda azalan məhsullar">
            {s.low.length === 0 && (
              <p className="text-muted-foreground text-sm">Bütün məhsulların stoku kifayətdir.</p>
            )}
            <ul className="divide-y text-sm">
              {s.low.map((p) => (
                <li key={p.id} className="flex justify-between gap-3 py-2">
                  <Link href={`/admin/mehsullar/${p.id}`} className="hover:text-accent">
                    {p.name}
                  </Link>
                  <strong className={`whitespace-nowrap ${p.stock ? "text-warning" : "text-destructive"}`}>
                    {p.stock ? `${p.stock} ədəd` : "bitib"}
                  </strong>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Ən çox satılanlar">
            {s.sold.length === 0 && (
              <p className="text-muted-foreground text-sm">İlk satışdan sonra burada görünəcək.</p>
            )}
            <ol className="divide-y text-sm">
              {s.sold.map((p) => (
                <li key={`${p.productId}-${p.name}`} className="flex justify-between gap-3 py-2">
                  <span>{p.name}</span>
                  <strong className="whitespace-nowrap">{p._sum.quantity} ədəd</strong>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}
