import type { Metadata } from "next";
import { Hero } from "@/components/store/hero";
import { HomeSections } from "@/components/store/home-sections";
import { JsonLd } from "@/components/store/json-ld";
import { activeBanners, getHome, getNav } from "@/server/catalog";
import { appUrl } from "@/server/request";
import { getSettings } from "@/server/settings";

export const metadata: Metadata = { alternates: { canonical: "/" } };
const FALLBACK = {
  title: "Gaming setup-ını yenilə",
  subtitle: "Mouse, keyboard, headset və mousepad-lər",
  ctaText: "Məhsullara bax",
  ctaHref: "/mehsullar",
  imageUrl: null,
};

export default async function HomePage() {
  const [sections, nav, hero, campaigns, settings] = await Promise.all([
    getHome(),
    getNav(),
    activeBanners("HERO"),
    activeBanners("CAMPAIGN"),
    getSettings(),
  ]);
  const url = appUrl();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "GameSense",
          url,
          inLanguage: "az",
          potentialAction: {
            "@type": "SearchAction",
            target: `${url}/mehsullar?q={query}`,
            "query-input": "required name=query",
          },
        }}
      />
      <Hero banner={hero[0] ?? FALLBACK} />
      <HomeSections sections={sections} nav={nav} banners={campaigns} settings={settings} />
    </>
  );
}
