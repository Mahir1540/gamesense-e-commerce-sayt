import type { Metadata } from "next";
import Link from "next/link";
import { Download, Plus, Upload } from "lucide-react";
import { ProductListPage } from "@/components/admin/product-list-page";
import { PageHead, type Search } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { requireAdminPage } from "@/server/auth";

export const metadata: Metadata = { title: "Məhsullar" };

export default async function Page({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdminPage();
  return (
    <>
      <PageHead title="Məhsullar" text="Toplu dəyişiklik üçün sətirləri seçin.">
        <Button asChild variant="outline">
          <a href="/api/admin/products/export" download>
            <Download aria-hidden /> CSV yüklə
          </a>
        </Button>
        <Button asChild variant="outline">
          <Link href="/admin/mehsullar/import">
            <Upload aria-hidden /> CSV import
          </Link>
        </Button>
        <Button asChild>
          <Link href="/admin/mehsullar/yeni">
            <Plus aria-hidden /> Yeni məhsul
          </Link>
        </Button>
      </PageHead>
      <ProductListPage kind="ACCESSORY" search={await searchParams} />
    </>
  );
}
