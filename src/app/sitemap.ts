import type { MetadataRoute } from "next";
import { PAGES } from "@/lib/pages";
import { getNav, productHref, visible } from "@/server/catalog";
import { db } from "@/server/db";
import { appUrl } from "@/server/request";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = appUrl();
  const [nav, products] = await Promise.all([
    getNav(),
    db.product.findMany({
      where: visible,
      select: { slug: true, kind: true, updatedAt: true },
      take: 45_000,
    }),
  ]);
  const paths = [
    "",
    "/mehsullar",
    "/kampaniyalar",
    "/faq",
    "/elaqe",
    "/sifaris-izle",
    ...nav.categories.map((c) => c.href),
    ...nav.brands.map((b) => `/brend/${b.slug}`),
    ...PAGES.map((p) => `/melumat/${p.slug}`),
  ];
  return [
    ...[...new Set(paths)].map((p) => ({ url: base + p })),
    ...products.map((p) => ({ url: base + productHref(p), lastModified: p.updatedAt })),
  ];
}
