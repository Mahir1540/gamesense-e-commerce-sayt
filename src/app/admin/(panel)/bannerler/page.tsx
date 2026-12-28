import type { Metadata } from "next";
import { CrudManager } from "@/components/admin/crud-manager";
import { PageHead, localInput } from "@/components/admin/ui";
import { CRUD } from "@/features/admin/crud-config";
import { requireAdminPage } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Bannerlər" };

export default async function Page() {
  await requireAdminPage();
  const rows = await db.banner.findMany({ orderBy: [{ placement: "asc" }, { sortOrder: "asc" }] });
  return (
    <>
      <PageHead
        title="Bannerlər"
        text="Hər yer üçün sırası ən kiçik aktiv banner əvvəl göstərilir. Şəkilsiz əsas bannerdə işıqlı klaviatura görünür."
      />
      <CrudManager
        entity="banner"
        head={["Başlıq", "Yer", "Link", "Sıra"]}
        rows={rows.map((r) => ({
          id: r.id,
          label: r.title,
          deleted: Boolean(r.deletedAt),
          active: r.isActive,
          cells: [
            r.title,
            CRUD.banner.fields[0]?.options?.[r.placement] ?? r.placement,
            r.ctaHref || "—",
            String(r.sortOrder),
          ],
          values: {
            placement: r.placement,
            title: r.title,
            subtitle: r.subtitle,
            ctaText: r.ctaText,
            ctaHref: r.ctaHref,
            imageUrl: r.imageUrl ?? "",
            sortOrder: String(r.sortOrder),
            startsAt: localInput(r.startsAt),
            endsAt: localInput(r.endsAt),
            isActive: r.isActive,
          },
        }))}
      />
    </>
  );
}
