import type { Metadata } from "next";
import { PageHead, pageOf, Pager, Table, withParams, type Search } from "@/components/admin/ui";
import { EmptyState } from "@/components/ui/misc";
import { formatDate } from "@/lib/utils";
import { requireAdminPage } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Jurnal" };
const SIZE = 50;
const ACTION: Record<string, string> = {
  create: "Yaratdı",
  update: "Dəyişdi",
  delete: "Sildi",
  restore: "Bərpa etdi",
  login: "Giriş",
  password: "Şifrə",
  login_failed: "Uğursuz giriş",
  price: "Qiymət",
  availability: "Mövcudluq",
  status: "Status",
  payment: "Ödəniş",
  moderate: "Rəy",
  import: "CSV import",
  bulk_price_percent: "Toplu qiymət (%)",
  bulk_price_set: "Toplu qiymət",
  bulk_stock_set: "Toplu stok",
  bulk_stock_add: "Toplu stok (+/−)",
  bulk_status: "Toplu status",
  bulk_delete: "Toplu silmə",
};
const ENTITY: Record<string, string> = {
  product: "Məhsul",
  game: "Oyun",
  category: "Kateqoriya",
  brand: "Brend",
  coupon: "Kupon",
  banner: "Banner",
  homeSection: "Ana səhifə",
  order: "Sifariş",
  review: "Rəy",
  settings: "Parametrlər",
  session: "Sessiya",
  subscriber: "Abunəçi",
};

function changes(data: unknown): string {
  if (!data || typeof data !== "object") return "";
  return Object.entries(data)
    .filter(([k]) => k !== "ids")
    .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.map(String).join(" → ") : String(v)}`)
    .join(", ");
}

export default async function Page({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdminPage();
  const search = await searchParams;
  const page = pageOf(search);
  const [total, rows] = await Promise.all([
    db.auditLog.count(),
    db.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * SIZE,
      take: SIZE,
      include: { user: { select: { email: true } } },
    }),
  ]);
  return (
    <>
      <PageHead title="Jurnal" text="Admin panelindəki bütün dəyişikliklər. Qiymətlər qəpiklə yazılır." />
      {rows.length === 0 ? (
        <EmptyState title="Jurnal boşdur" />
      ) : (
        <Table head={["Vaxt", "Admin", "Əməliyyat", "Bölmə", "Təfərrüat", "IP"]}>
          {rows.map((r) => (
            <tr key={r.id} className="align-top">
              <td className="text-muted-foreground whitespace-nowrap">{formatDate(r.createdAt, true)}</td>
              <td>{r.user?.email ?? "—"}</td>
              <td className="whitespace-nowrap">{ACTION[r.action] ?? r.action}</td>
              <td>{ENTITY[r.entity] ?? r.entity}</td>
              <td className="max-w-md break-words">
                {r.summary}
                <span className="text-muted-foreground block text-xs">{changes(r.data)}</span>
              </td>
              <td className="text-muted-foreground">{r.ip}</td>
            </tr>
          ))}
        </Table>
      )}
      <Pager
        page={page}
        pages={Math.ceil(total / SIZE)}
        href={(n) => withParams("/admin/jurnal", search, { sehife: String(n) })}
      />
    </>
  );
}
