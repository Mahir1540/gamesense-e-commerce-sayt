import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { PAGES } from "@/lib/pages";
import type { SiteSettings } from "@/lib/schemas";
import { whatsappUrl } from "@/lib/phone";
import type { activeBanners, getNav } from "@/server/catalog";
import { CategoryBar, CategoryDrawer } from "./category-menu";
import { HeaderIcons } from "./header-icons";
import { NewsletterForm } from "./newsletter-form";
import { SearchBox } from "./search-box";
import { WhatsAppIcon } from "./whatsapp-icon";

type Nav = Awaited<ReturnType<typeof getNav>>;
type Banners = Awaited<ReturnType<typeof activeBanners>>;
const GREETING = "Salam! GameSense məhsulları ilə bağlı sualım var.";

export function SiteLogo({ url, className }: { url: string; className?: string }) {
  if (!url) return <Logo className={className} />;
  // eslint-disable-next-line @next/next/no-img-element -- admin tərəfindən yüklənən loqonun ölçüsü əvvəlcədən bilinmir
  return <img src={url} alt="GameSense" className={className ?? "h-9 w-auto"} />;
}

export function TopBar({ banners, settings }: { banners: Banners; settings: SiteSettings }) {
  const main = banners[0];
  return (
    <div className="bg-card border-b text-xs">
      <div className="shell flex min-h-10 items-center justify-between gap-6">
        {main &&
          (main.ctaHref ? (
            <Link href={main.ctaHref} className="hover:text-accent py-2">
              {main.title}
            </Link>
          ) : (
            <p className="py-2">{main.title}</p>
          ))}
        <div className="text-muted-foreground ml-auto hidden items-center gap-5 md:flex">
          <Link href="/kampaniyalar" className="hover:text-accent">
            Kampaniyalar
          </Link>
          <Link href="/sifaris-izle" className="hover:text-accent">
            Sifariş izləmə
          </Link>
          {settings.whatsapp && (
            <a
              href={whatsappUrl(settings.whatsapp, GREETING)}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-accent flex items-center gap-1.5"
            >
              <WhatsAppIcon className="size-4" /> WhatsApp
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export function Header({ nav, settings, loggedIn }: { nav: Nav; settings: SiteSettings; loggedIn: boolean }) {
  return (
    <header className="bg-background sticky top-0 z-40 border-b">
      <div className="shell flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 lg:flex-nowrap lg:gap-8 lg:py-3.5">
        <CategoryDrawer categories={nav.categories} />
        <Link href="/" aria-label="GameSense, ana səhifə" className="shrink-0">
          <SiteLogo url={settings.logoUrl} className="h-7 w-auto sm:h-9" />
        </Link>
        <SearchBox className="order-last w-full lg:order-none lg:w-auto lg:grow" />
        <div className="ml-auto lg:ml-0">
          <HeaderIcons loggedIn={loggedIn} />
        </div>
      </div>
      <CategoryBar categories={nav.categories} />
    </header>
  );
}

export function Footer({ nav, settings: s }: { nav: Nav; settings: SiteSettings }) {
  const social = (
    [
      ["Instagram", s.instagram],
      ["Facebook", s.facebook],
      ["TikTok", s.tiktok],
      ["YouTube", s.youtube],
    ] as const
  ).filter(([, url]) => url);
  const link = "block py-1.5 text-sm text-muted-foreground hover:text-accent";
  return (
    <footer className="bg-card mt-20 border-t">
      <div className="shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div className="space-y-4">
          <SiteLogo url={s.logoUrl} />
          <p className="text-muted-foreground max-w-xs text-sm">
            Gaming aksesuarları və qanuni rəqəmsal oyun məhsulları.
          </p>
          <address className="space-y-1 text-sm not-italic">
            {s.phone && (
              <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="hover:text-accent block">
                {s.phone}
              </a>
            )}
            {s.email && (
              <a href={`mailto:${s.email}`} className="hover:text-accent block">
                {s.email}
              </a>
            )}
            <span className="text-muted-foreground block">{s.address}</span>
            <span className="text-muted-foreground block">{s.workingHours}</span>
          </address>
        </div>
        <nav aria-label="Kateqoriyalar (footer)">
          <h2 className="mb-2 font-semibold">Kateqoriyalar</h2>
          {nav.categories.map((c) => (
            <Link key={c.id} href={c.href} className={link}>
              {c.name}
            </Link>
          ))}
        </nav>
        <nav aria-label="Məlumat">
          <h2 className="mb-2 font-semibold">Məlumat</h2>
          {PAGES.map((p) => (
            <Link key={p.slug} href={`/melumat/${p.slug}`} className={link}>
              {p.title}
            </Link>
          ))}
          <Link href="/faq" className={link}>
            Suallar
          </Link>
          <Link href="/elaqe" className={link}>
            Əlaqə
          </Link>
        </nav>
        <div>
          <h2 className="mb-2 font-semibold">Endirimlərdən xəbərdar ol</h2>
          <NewsletterForm />
          {social.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-x-5">
              {social.map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noopener noreferrer" className={link}>
                  {name}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="border-t">
        <p className="shell text-muted-foreground py-5 text-xs">
          © {new Date().getFullYear()} GameSense. Məhsul və brend adları müvafiq sahiblərinə məxsusdur.
        </p>
      </div>
    </footer>
  );
}

export function WhatsAppFloat({ number }: { number: string }) {
  if (!number) return null;
  return (
    <a
      href={whatsappUrl(number, GREETING)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp-da yaz"
      className="fixed right-4 bottom-20 z-30 grid size-13 place-items-center rounded-full bg-[#0f7a40] text-white shadow-lg hover:bg-[#12914c] lg:right-6 lg:bottom-6"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
