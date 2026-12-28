import type { Metadata } from "next";
import { CrudManager } from "@/components/admin/crud-manager";
import { PageHead } from "@/components/admin/ui";
import { requireAdminPage } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Brendlər" };

export default async function Page() {
  await requireAdminPage();
  const rows = await db.brand.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: { where: { deletedAt: null } } } } },
  });
  return (
    <>
      <PageHead title="Brendlər" text="Brend loqosunu yalnız istifadə hüququnuz varsa yükləyin." />
      <CrudManager
        entity="brand"
        head={["Ad", "Slug", "Məhsul", "Sıra"]}
        rows={rows.map((r) => ({
          id: r.id,
          label: r.name,
          deleted: Boolean(r.deletedAt),
          active: r.isActive,
          cells: [r.name, r.slug, String(r._count.products), String(r.sortOrder)],
          values: {
            name: r.name,
            slug: r.slug,
            logoUrl: r.logoUrl ?? "",
            sortOrder: String(r.sortOrder),
            isActive: r.isActive,
          },
        }))}
      />
    </>
  );
}
