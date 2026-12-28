import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail, productMetadata } from "@/components/store/product-detail";
import { getProduct } from "@/server/catalog";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug, "ACCESSORY");
  return p ? productMetadata(p) : {};
}

export default async function Page({ params }: Props) {
  const p = await getProduct((await params).slug, "ACCESSORY");
  if (!p) notFound();
  return <ProductDetail p={p} />;
}
