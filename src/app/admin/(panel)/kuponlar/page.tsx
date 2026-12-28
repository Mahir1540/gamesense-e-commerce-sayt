import type { Metadata } from "next";
import { CrudManager } from "@/components/admin/crud-manager";
import { PageHead, localInput } from "@/components/admin/ui";
import { formatMoney, moneyInput } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { requireAdminPage } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Kuponlar" };

export default async function Page() {
  await requireAdminPage();
  const rows = await db.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageHead title="Kuponlar" text="Kupon səbətin məhsul məbləğinə tətbiq olunur, çatdırılmaya yox." />
      <CrudManager
        entity="coupon"
        head={["Kod", "Endirim", "Minimum səbət", "İstifadə", "Bitmə"]}
        rows={rows.map((r) => ({
          id: r.id,
          label: r.code,
          deleted: Boolean(r.deletedAt),
          active: r.isActive,
          cells: [
            r.code,
            r.type === "PERCENT" ? `${r.value}%` : formatMoney(r.value),
            r.minSubtotal ? formatMoney(r.minSubtotal) : "—",
            `${r.usedCount}${r.usageLimit ? ` / ${r.usageLimit}` : ""}`,
            r.endsAt ? formatDate(r.endsAt, true) : "—",
          ],
          values: {
            code: r.code,
            type: r.type,
            value: r.type === "PERCENT" ? String(r.value) : moneyInput(r.value),
            minSubtotal: r.minSubtotal ? moneyInput(r.minSubtotal) : "",
            usageLimit: String(r.usageLimit ?? ""),
            startsAt: localInput(r.startsAt),
            endsAt: localInput(r.endsAt),
            isActive: r.isActive,
          },
        }))}
      />
    </>
  );
}
