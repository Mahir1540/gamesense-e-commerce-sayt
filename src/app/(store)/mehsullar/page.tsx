import type { Metadata } from "next";
import { CatalogPage } from "@/components/store/catalog-page";
import { parseCatalogParams, type RawParams } from "@/lib/catalog-params";

type Props = { searchParams: Promise<RawParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = parseCatalogParams(await searchParams);
  return {
    title: q ? `“${q}” üzrə axtarış` : "Bütün məhsullar",
    description: "Gaming maus, klaviatura, qulaqlıq, mousepad, mikrofon və setlər.",
    alternates: { canonical: "/mehsullar" },
    robots: q ? { index: false } : undefined,
  };
}

export default async function Page({ searchParams }: Props) {
  const params = await searchParams;
  const { q } = parseCatalogParams(params);
  return (
    <CatalogPage
      title={q ? `“${q}” üzrə nəticələr` : "Bütün məhsullar"}
      path="/mehsullar"
      params={params}
      kind={q ? undefined : "ACCESSORY"}
    />
  );
}
