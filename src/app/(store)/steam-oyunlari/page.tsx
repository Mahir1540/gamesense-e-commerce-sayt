import type { Metadata } from "next";
import { CatalogPage } from "@/components/store/catalog-page";
import type { RawParams } from "@/lib/catalog-params";

export const metadata: Metadata = {
  title: "Steam oyunları kataloqu",
  description:
    "Hekayə, RPG, açıq dünya və souls-like oyunlar: janr, buraxılış tarixi və rəsmi Steam linkləri.",
  alternates: { canonical: "/steam-oyunlari" },
};

export default async function Page({ searchParams }: { searchParams: Promise<RawParams> }) {
  return (
    <CatalogPage
      title="Steam oyunları"
      description="Yalnız satış hüququ təsdiqlənmiş oyunlar sifariş edilir. Qalanları kataloq üçündür və rəsmi mağazaya yönləndirir."
      path="/steam-oyunlari"
      params={await searchParams}
      kind="GAME"
    />
  );
}
