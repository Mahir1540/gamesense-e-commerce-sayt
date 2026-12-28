import { CookieNotice } from "@/components/store/cookie-notice";
import { MobileNav } from "@/components/store/header-icons";
import { Footer, Header, TopBar, WhatsAppFloat } from "@/components/store/site-chrome";
import { ListsSync, Providers } from "@/components/providers";
import { getUser } from "@/server/auth";
import { activeBanners, getNav } from "@/server/catalog";
import { getSettings } from "@/server/settings";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [nav, settings, banners, user] = await Promise.all([getNav(), getSettings(), activeBanners("TOPBAR"), getUser()]);
  return (
    <Providers>
      <a href="#main" className="sr-only z-50 bg-primary px-4 py-3 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Əsas məzmuna keç</a>
      <ListsSync userId={user?.id ?? null} />
      <TopBar banners={banners} settings={settings} />
      <Header nav={nav} settings={settings} loggedIn={Boolean(user)} />
      <main id="main" tabIndex={-1} className="min-h-[55vh] outline-none">{children}</main>
      <Footer nav={nav} settings={settings} />
      <div aria-hidden className="h-14 bg-card lg:hidden" />
      <WhatsAppFloat number={settings.whatsapp} />
      <MobileNav loggedIn={Boolean(user)} />
      <CookieNotice />
    </Providers>
  );
}
