import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GameForm } from "@/components/admin/game-form";
import { PageHead } from "@/components/admin/ui";
import { GENRES } from "@/lib/labels";
import { moneyInput } from "@/lib/money";
import type { GameForm as Form } from "@/lib/schemas";
import { requireAdminPage } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Oyun" };

const EMPTY: Form = {
  name: "",
  slug: "",
  sku: "",
  status: "DRAFT",
  price: "",
  oldPrice: "",
  stock: "0",
  shortDescription: "",
  description: "",
  isFeatured: false,
  isBestseller: false,
  isNew: false,
  isCampaign: false,
  seoTitle: "",
  seoDescription: "",
  images: [],
  developer: "",
  publisher: "",
  releaseDate: "",
  genres: [],
  platforms: ["Windows"],
  languages: ["İngilis"],
  steamAppId: "",
  steamUrl: "",
  licenseStatus: "CATALOG_ONLY",
  licenseNote: "",
  isAvailable: false,
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const isNew = id === "yeni";
  const p = isNew
    ? null
    : await db.product.findFirst({
        where: { id, kind: "GAME" },
        include: { images: { orderBy: { sortOrder: "asc" } }, game: true },
      });
  const g = p?.game;
  if (!isNew && !g) notFound();
  const defaults: Form =
    p && g
      ? {
          name: p.name,
          slug: p.slug,
          sku: p.sku,
          status: p.status,
          price: moneyInput(p.price),
          oldPrice: moneyInput(p.oldPrice),
          stock: String(p.stock),
          shortDescription: p.shortDescription,
          description: p.description,
          isFeatured: p.isFeatured,
          isBestseller: p.isBestseller,
          isNew: p.isNew,
          isCampaign: p.isCampaign,
          seoTitle: p.seoTitle ?? "",
          seoDescription: p.seoDescription ?? "",
          images: p.images.map(({ url, alt }) => ({ url, alt })),
          developer: g.developer,
          publisher: g.publisher,
          releaseDate: g.releaseDate?.toISOString().slice(0, 10) ?? "",
          genres: GENRES.filter((x) => g.genres.includes(x)),
          platforms: g.platforms,
          languages: g.languages,
          steamAppId: String(g.steamAppId ?? ""),
          steamUrl: g.steamUrl ?? "",
          licenseStatus: g.licenseStatus,
          licenseNote: g.licenseNote,
          isAvailable: g.isAvailable,
        }
      : EMPTY;
  return (
    <>
      <PageHead title={p?.name ?? "Yeni oyun"} />
      <GameForm id={p?.id ?? null} defaults={defaults} baseline={p && { stock: p.stock, variants: {} }} />
    </>
  );
}
