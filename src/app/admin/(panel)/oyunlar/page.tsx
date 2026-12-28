import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ProductListPage } from "@/components/admin/product-list-page";
import { PageHead, type Search } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { requireAdminPage } from "@/server/auth";

export const metadata: Metadata = { title: "Steam oyunları" };

export default async function Page({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdminPage();
  return (
    <>
      <PageHead
        title="Steam oyunları"
        text="Oyun yalnız lisenziya növü və satış hüququnun istinadı yazılanda, “Mövcudluq” açıq və stok 0-dan çox olanda satılır."
      >
        <Button asChild>
          <Link href="/admin/oyunlar/yeni">
            <Plus aria-hidden /> Yeni oyun
          </Link>
        </Button>
      </PageHead>
      <ProductListPage kind="GAME" search={await searchParams} />
    </>
  );
}
