import type { Metadata } from "next";
import { CatalogPage } from "@/components/store/catalog-page";
import type { RawParams } from "@/lib/catalog-params";

export const metadata: Metadata = {
  title: "Kampaniyalar və endirimlər",
  description: "Hazırda endirimdə olan gaming aksesuarları.",
  alternates: { canonical: "/kampaniyalar" },
};

export default async function Page({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  return (
    <CatalogPage
      title="Kampaniyalar"
      description="Hazırda endirimdə olan bütün məhsullar."
      path="/kampaniyalar"
      params={{ ...params, sirala: params.sirala ?? "endirim" }}
      fixed={{ onSale: true }}
    />
  );
}
