import type { Metadata } from "next";
import { CrudManager } from "@/components/admin/crud-manager";
import { PageHead } from "@/components/admin/ui";
import { requireAdminPage } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Ana səhifə bölmələri" };

export default async function Page() {
  await requireAdminPage();
  const rows = await db.homeSection.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHead title="Ana səhifə bölmələri" text="Bölmələrin sırasını, başlığını və görünməsini dəyişin." />
      <CrudManager
        entity="homeSection"
        head={["Başlıq", "Alt mətn", "Say", "Sıra"]}
        rows={rows.map((r) => ({
          id: r.id,
          label: r.title,
          deleted: false,
          active: r.isActive,
          cells: [r.title, r.subtitle || "—", String(r.itemLimit), String(r.sortOrder)],
          values: {
            title: r.title,
            subtitle: r.subtitle,
            itemLimit: String(r.itemLimit),
            sortOrder: String(r.sortOrder),
            isActive: r.isActive,
          },
        }))}
      />
    </>
  );
}
