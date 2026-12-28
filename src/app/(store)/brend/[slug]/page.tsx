import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogPage } from "@/components/store/catalog-page";
import type { RawParams } from "@/lib/catalog-params";
import { getNav } from "@/server/catalog";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<RawParams> };
const find = async (slug: string) => (await getNav()).brands.find((b) => b.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = await find((await params).slug);
  return b
    ? {
        title: `${b.name} məhsulları`,
        description: `${b.name} gaming aksesuarları: qiymətlər, stok və texniki göstəricilər.`,
        alternates: { canonical: `/brend/${b.slug}` },
      }
    : {};
}

export default async function Page({ params, searchParams }: Props) {
  const b = await find((await params).slug);
  if (!b) notFound();
  return (
    <CatalogPage
      title={b.name}
      path={`/brend/${b.slug}`}
      params={await searchParams}
      kind="ACCESSORY"
      fixed={{ brands: [b.slug] }}
      hide="brand"
    />
  );
}
