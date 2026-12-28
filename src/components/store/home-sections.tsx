import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { whatsappUrl } from "@/lib/phone";
import type { SiteSettings } from "@/lib/schemas";
import type { activeBanners, getHome, getNav } from "@/server/catalog";
import { FaqList } from "./faq-list";
import { ProductArt } from "./product-art";
import { ProductCard, ProductGrid } from "./product-card";
import { ProductImage } from "./product-image";
import { DiscountTag, Price } from "./price";
import { WhatsAppIcon } from "./whatsapp-icon";

type Section = Awaited<ReturnType<typeof getHome>>[number];
type Nav = Awaited<ReturnType<typeof getNav>>;
type Banner = Awaited<ReturnType<typeof activeBanners>>[number];

const MORE: Partial<Record<Section["type"], string>> = {
  WEEKLY: "/mehsullar",
  CAMPAIGNS: "/kampaniyalar",
  BESTSELLERS: "/mehsullar?sirala=populyar",
  NEW_ARRIVALS: "/mehsullar?sirala=yeni",
  BUNDLES: "/kateqoriya/gaming-setler",
  STEAM: "/steam-oyunlari",
  FAQ: "/faq",
};

function Block({ s, children }: { s: Section; children: ReactNode }) {
  const more = MORE[s.type];
  return (
    <section className="shell mt-14 lg:mt-20" aria-labelledby={`s-${s.id}`}>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 id={`s-${s.id}`} className="display text-2xl sm:text-3xl">
            {s.title}
          </h2>
          {s.subtitle && <p className="text-muted-foreground mt-1">{s.subtitle}</p>}
        </div>
        {more && (
          <Link
            href={more}
            aria-label={`${s.title}: hamısı`}
            className="text-accent flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold hover:underline"
          >
            Hamısı <ArrowRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

const Brands = ({ s, nav }: { s: Section; nav: Nav }) => (
  <section aria-label={s.title} className="bg-card border-b">
    <ul className="shell scroll-row flex items-center gap-8 lg:justify-between">
      {nav.brands.slice(0, s.itemLimit).map((b) => (
        <li key={b.id} className="shrink-0">
          <Link
            href={`/brend/${b.slug}`}
            className="display text-muted-foreground hover:text-foreground flex min-h-16 items-center text-lg transition-colors"
          >
            {b.logoUrl ? (
              <Image
                src={b.logoUrl}
                alt={b.name}
                width={96}
                height={32}
                unoptimized
                className="h-8 w-auto object-contain"
              />
            ) : (
              b.name
            )}
          </Link>
        </li>
      ))}
    </ul>
  </section>
);

const Categories = ({ s, nav }: { s: Section; nav: Nav }) => (
  <Block s={s}>
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {nav.categories.slice(0, s.itemLimit).map((c) => (
        <li key={c.id}>
          <Link
            href={c.href}
            className="group bg-card hover:border-primary relative flex h-36 overflow-hidden rounded-xl border p-4 transition-colors sm:h-44"
          >
            <span className="relative z-10 max-w-[70%]">
              <span className="block font-semibold sm:text-lg sm:leading-6">{c.name}</span>
              <span className="text-muted-foreground mt-1 block text-xs">{c._count.products} məhsul</span>
            </span>
            <span className="absolute -right-6 -bottom-6 size-32 transition-transform duration-300 group-hover:-translate-y-1.5 sm:size-40">
              {c.imageUrl ? (
                <Image
                  src={c.imageUrl}
                  alt=""
                  fill
                  sizes="160px"
                  unoptimized={!c.imageUrl.startsWith("/uploads/")}
                  className="object-contain"
                />
              ) : c.art === "game" ? (
                <Controller />
              ) : (
                <ProductArt kind={c.art} title="" />
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  </Block>
);

const Controller = () => (
  <svg viewBox="0 0 240 240" aria-hidden className="size-full">
    <path
      d="M78 84h84c34 0 50 40 50 76 0 26-26 28-40 8l-10-14H78l-10 14c-14 20-40 18-40-8 0-36 16-76 50-76Z"
      fill="#1b2740"
      stroke="#3a4d78"
      strokeWidth="2"
    />
    <path d="M80 104v28M66 118h28" stroke="#0a66ff" strokeWidth="10" strokeLinecap="round" />
    <circle cx="150" cy="126" r="7" fill="#8fb6ff" />
    <circle cx="168" cy="110" r="7" fill="#0a66ff" />
  </svg>
);

function Campaigns({ s, banners }: { s: Section; banners: Banner[] }) {
  if (!s.products.length && !banners.length) return null;
  return (
    <Block s={s}>
      {banners.length > 0 && (
        <div className="mb-4 grid gap-4 md:grid-cols-2">
          {banners.slice(0, 2).map((b, i) => (
            <Link
              key={b.id}
              href={b.ctaHref || "/kampaniyalar"}
              className="group relative flex min-h-44 flex-col justify-center overflow-hidden rounded-xl bg-[#0b2a66] p-6 text-white"
            >
              <span
                aria-hidden
                className="bg-primary absolute inset-y-0 right-0 w-1/2 [clip-path:polygon(35%_0,100%_0,100%_100%,0_100%)]"
              />
              <span aria-hidden className="absolute top-1/2 right-2 size-40 -translate-y-1/2">
                {b.imageUrl ? (
                  <Image
                    src={b.imageUrl}
                    alt=""
                    fill
                    sizes="160px"
                    unoptimized={!b.imageUrl.startsWith("/uploads/")}
                    className="object-contain"
                  />
                ) : (
                  <ProductArt kind={i ? "mouse" : "set"} title="" />
                )}
              </span>
              <span className="display relative max-w-[60%] text-2xl">{b.title}</span>
              {b.subtitle && (
                <span className="relative mt-2 max-w-[52%] text-sm text-[#d2e1ff]">{b.subtitle}</span>
              )}
              {b.ctaText && (
                <span className="relative mt-4 flex items-center gap-1 text-sm font-semibold underline-offset-4 group-hover:underline">
                  {b.ctaText} <ArrowRight className="size-4" aria-hidden />
                </span>
              )}
            </Link>
          ))}
        </div>
      )}
      <ProductGrid products={s.products} />
    </Block>
  );
}

const Bundles = ({ s }: { s: Section }) => (
  <Block s={s}>
    <ul className="grid gap-4 lg:grid-cols-3">
      {s.products.map((p) => (
        <li
          key={p.id}
          className="group bg-card hover:border-primary relative flex gap-4 rounded-xl border p-4 transition-colors"
        >
          <ProductImage
            src={p.image}
            alt=""
            art={p.art}
            sizes="140px"
            className="size-28 shrink-0 rounded-lg sm:size-36"
          />
          <div className="flex min-w-0 flex-col items-start gap-2">
            <h3 className="font-semibold">
              <Link href={p.href} className="group-hover:text-accent after:absolute after:inset-0">
                {p.name}
              </Link>
            </h3>
            <p className="text-muted-foreground line-clamp-2 text-sm">{p.short}</p>
            <div className="mt-auto flex flex-wrap items-center gap-2">
              <Price price={p.price} oldPrice={p.oldPrice} />
              <DiscountTag percent={p.discountPercent} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  </Block>
);

function WhatsAppCta({ s, number }: { s: Section; number: string }) {
  if (!number) return null;
  return (
    <section className="shell mt-14 lg:mt-20">
      <div className="flex flex-col items-start justify-between gap-5 rounded-xl border border-[#1b7a46] bg-[#0a2417] p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="display text-2xl">{s.title}</h2>
          <p className="mt-1.5 max-w-lg text-[#bfe3cd]">{s.subtitle}</p>
        </div>
        <Button asChild variant="whatsapp" size="lg">
          <a
            href={whatsappUrl(number, "Salam! Setup seçimində kömək lazımdır. Büdcəm: ")}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon /> WhatsApp-da yaz
          </a>
        </Button>
      </div>
    </section>
  );
}

export function HomeSections({
  sections,
  nav,
  banners,
  settings,
}: {
  sections: Section[];
  nav: Nav;
  banners: Banner[];
  settings: SiteSettings;
}) {
  return sections.map((s) => {
    switch (s.type) {
      case "BRANDS":
        return <Brands key={s.id} s={s} nav={nav} />;
      case "CATEGORIES":
        return <Categories key={s.id} s={s} nav={nav} />;
      case "CAMPAIGNS":
        return <Campaigns key={s.id} s={s} banners={banners} />;
      case "BUNDLES":
        return s.products.length ? <Bundles key={s.id} s={s} /> : null;
      case "FAQ":
        return settings.faqs.length ? (
          <Block key={s.id} s={s}>
            <FaqList items={settings.faqs.slice(0, s.itemLimit)} />
          </Block>
        ) : null;
      case "WHATSAPP":
        return <WhatsAppCta key={s.id} s={s} number={settings.whatsapp} />;
      case "STEAM":
        return s.products.length ? (
          <Block key={s.id} s={s}>
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {s.products.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          </Block>
        ) : null;
      default:
        return s.products.length ? (
          <Block key={s.id} s={s}>
            <ProductGrid products={s.products} />
          </Block>
        ) : null;
    }
  });
}
