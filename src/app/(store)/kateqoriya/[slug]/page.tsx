import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CatalogPage } from "@/components/store/catalog-page";
import type { RawParams } from "@/lib/catalog-params";
import { getNav } from "@/server/catalog";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<RawParams> };
const find = async (slug: string) => (await getNav()).categories.find((c) => c.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await find((await params).slug);
  return c
    ? {
        title: `${c.name}: qiymətlər və modellər`,
        description: c.description,
        alternates: { canonical: `/kateqoriya/${c.slug}` },
      }
    : {};
}

export default async function Page({ params, searchParams }: Props) {
  const c = await find((await params).slug);
  if (!c) notFound();
  if (c.art === "game") redirect("/steam-oyunlari");
  return (
    <CatalogPage
      title={c.name}
      description={c.description}
      path={`/kateqoriya/${c.slug}`}
      params={await searchParams}
      kind="ACCESSORY"
      fixed={{ categories: [c.slug] }}
      hide="category"
    />
  );
}
