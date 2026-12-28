import Link from "next/link";
import type { ReactNode } from "react";
import { ExternalLink, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/misc";
import { purchaseState } from "@/lib/availability";
import { CONNECTIVITY, type ArtKind } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import { parseSpecs } from "@/lib/specs";
import { formatDate } from "@/lib/utils";
import { getUser } from "@/server/auth";
import { productHref, similarProducts, type FullProduct } from "@/server/catalog";
import { appUrl } from "@/server/request";
import { getSettings } from "@/server/settings";
import { Breadcrumbs } from "./breadcrumbs";
import { Gallery } from "./gallery";
import { JsonLd } from "./json-ld";
import { ProductGrid } from "./product-card";
import { PurchasePanel } from "./purchase-panel";
import { ReviewForm } from "./review-form";
import { Stars } from "./stars";

const Section = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="mt-12">
    <h2 id={id} className="display mb-4 text-2xl">
      {title}
    </h2>
    {children}
  </section>
);

function specRows(p: FullProduct): [string, ReactNode][] {
  if (p.game) {
    const g = p.game;
    return [
      ["Tərtibatçı", g.developer],
      ["Naşir", g.publisher],
      ["Buraxılış tarixi", g.releaseDate && formatDate(g.releaseDate)],
      ["Platforma", g.platforms.join(", ")],
      ["Dillər", g.languages.join(", ")],
      ["SKU", p.sku],
    ];
  }
  return [
    ["Brend", p.brand?.name],
    ["Bağlantı", p.connectivity && CONNECTIVITY[p.connectivity]],
    ["Sensor", p.sensorType],
    ["DPI", p.dpi],
    ["Switch", p.switchType],
    ["Rənglər", p.colors.join(", ")],
    ...parseSpecs(p.specs).map((s): [string, string] => [s.label, s.value]),
    ["Zəmanət", p.warrantyMonths ? `${p.warrantyMonths} ay` : null],
    ["SKU", p.sku],
  ];
}

export async function ProductDetail({ p }: { p: FullProduct }) {
  const [settings, similar, user] = await Promise.all([getSettings(), similarProducts(p), getUser()]);
  const state = purchaseState(p);
  const url = appUrl() + productHref(p);
  const art = p.category.art as ArtKind;
  const g = p.game;
  const parent = g
    ? { label: "Steam oyunları", href: "/steam-oyunlari" }
    : { label: p.category.name, href: `/kateqoriya/${p.category.slug}` };
  return (
    <div className="shell py-6 lg:py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": g ? "VideoGame" : "Product",
          name: p.name,
          sku: g ? undefined : p.sku,
          description: p.shortDescription,
          url,
          image: p.images.map((i) => new URL(i.url, appUrl()).href),
          brand: p.brand ? { "@type": "Brand", name: p.brand.name } : undefined,
          ...(state !== "catalog_only" && {
            offers: {
              "@type": "Offer",
              price: (p.price / 100).toFixed(2),
              priceCurrency: "AZN",
              url,
              availability: `https://schema.org/${state === "available" ? "InStock" : "OutOfStock"}`,
            },
          }),
          ...(p.ratingCount > 0 && {
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: p.ratingAvg.toFixed(1),
              reviewCount: p.ratingCount,
            },
          }),
        }}
      />
      <Breadcrumbs items={[parent, { label: p.name }]} />
      <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        <Gallery images={p.images} name={p.name} art={art} />
        <div>
          {p.brand && (
            <Link
              href={`/brend/${p.brand.slug}`}
              className="text-accent text-sm font-semibold hover:underline"
            >
              {p.brand.name}
            </Link>
          )}
          <h1 className="display mt-1 text-3xl sm:text-4xl">{p.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            {p.isNew && <Badge className="bg-white text-[#0c1424]">Yeni</Badge>}
            {g?.genres.map((x) => (
              <Link key={x} href={`/steam-oyunlari?janr=${encodeURIComponent(x)}`}>
                <Badge className="hover:text-accent">{x}</Badge>
              </Link>
            ))}
            {p.ratingCount > 0 && (
              <a href="#reyler" className="text-muted-foreground hover:text-accent flex items-center gap-1.5">
                <Stars value={p.ratingAvg} /> {p.ratingAvg.toFixed(1)} ({p.ratingCount})
              </a>
            )}
          </div>
          <p className="text-muted-foreground mt-4">{p.shortDescription}</p>
          <div className="mt-6">
            <PurchasePanel
              state={state}
              whatsapp={settings.whatsapp}
              variants={p.variants.map(({ id, name, colorHex, priceDelta, stock }) => ({
                id,
                name,
                colorHex,
                priceDelta,
                stock,
              }))}
              product={{
                id: p.id,
                name: p.name,
                price: p.price,
                oldPrice: p.oldPrice,
                discountPercent: p.discountPercent,
                stock: p.stock,
                lowStockAt: p.lowStockAt,
                url,
                game: Boolean(g),
              }}
            />
          </div>
          {g &&
            (g.steamUrl ? (
              <Button asChild variant="outline" className="mt-3">
                <a href={g.steamUrl} target="_blank" rel="noopener noreferrer">
                  Rəsmi Steam səhifəsi <ExternalLink aria-hidden />
                </a>
              </Button>
            ) : (
              <p className="text-muted-foreground mt-4 text-sm">Bu oyun Steam-də satılmır.</p>
            ))}
          {!g && (
            <dl className="mt-7 grid gap-4 border-t pt-6 text-sm">
              <div className="flex gap-3">
                <Truck className="text-accent size-5 shrink-0" aria-hidden />
                <div>
                  <dt className="font-semibold">Çatdırılma</dt>
                  <dd className="text-muted-foreground mt-1">
                    {settings.deliveryMethods
                      .filter((m) => m.isActive)
                      .map((m) => (
                        <span key={m.code} className="block">
                          {m.name}: {m.price ? formatMoney(m.price) : "pulsuz"}
                          {m.freeFrom ? `, ${formatMoney(m.freeFrom)}-dan pulsuz` : ""} ({m.eta})
                        </span>
                      ))}
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <ShieldCheck className="text-accent size-5 shrink-0" aria-hidden />
                <div>
                  <dt className="font-semibold">Zəmanət</dt>
                  <dd className="text-muted-foreground mt-1">
                    {p.warrantyMonths
                      ? `${p.warrantyMonths} ay, istehsal qüsurlarına.`
                      : "Bu məhsula zəmanət verilmir."}{" "}
                    <Link href="/melumat/zemanet" className="text-accent underline">
                      Şərtlər
                    </Link>
                  </dd>
                </div>
              </div>
            </dl>
          )}
        </div>
      </div>
      <div className="grid gap-x-12 lg:grid-cols-2">
        <Section id="tesvir" title="Təsvir">
          <p className="text-muted-foreground max-w-[65ch] whitespace-pre-line">
            {p.description || p.shortDescription}
          </p>
        </Section>
        <Section id="xususiyyetler" title={g ? "Oyun məlumatı" : "Texniki xüsusiyyətlər"}>
          <dl className="divide-y border-y text-sm">
            {specRows(p)
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="grid grid-cols-[9rem_1fr] gap-4 py-3">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="break-words">{v}</dd>
                </div>
              ))}
          </dl>
        </Section>
      </div>
      <Section id="reyler" title="Müştəri rəyləri">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            {p.reviews.length === 0 && (
              <p className="text-muted-foreground">
                Hələ rəy yoxdur. Bu məhsulu almısınızsa, ilk rəyi siz yazın.
              </p>
            )}
            <ul className="divide-y">
              {p.reviews.map((r) => (
                <li key={r.id} className="py-4 first:pt-0">
                  <div className="flex flex-wrap items-center gap-x-3 text-sm">
                    <strong>{r.user.name.split(" ")[0]}</strong>
                    <Stars value={r.rating} />
                    <time className="text-muted-foreground">{formatDate(r.createdAt)}</time>
                  </div>
                  <p className="text-muted-foreground mt-2 whitespace-pre-line">{r.body}</p>
                </li>
              ))}
            </ul>
          </div>
          {user ? (
            <ReviewForm productId={p.id} />
          ) : (
            <p className="text-muted-foreground text-sm">
              Rəy yazmaq üçün{" "}
              <Link
                className="text-accent underline"
                href={`/giris?next=${encodeURIComponent(productHref(p))}`}
              >
                hesabınıza daxil olun
              </Link>
              .
            </p>
          )}
        </div>
      </Section>
      {similar.length > 0 && (
        <Section id="oxsar" title={g ? "Oxşar oyunlar" : "Oxşar məhsullar"}>
          <ProductGrid products={similar} />
        </Section>
      )}
    </div>
  );
}

export function productMetadata(p: FullProduct) {
  const title = p.seoTitle || p.name;
  const description = p.seoDescription || p.shortDescription;
  const image = p.images[0]?.url;
  return {
    title,
    description,
    alternates: { canonical: productHref(p) },
    openGraph: { title, description, url: productHref(p), ...(image && { images: [image] }) },
  };
}
