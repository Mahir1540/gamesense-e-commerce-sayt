import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { discountPercent } from "../src/lib/money";
import { slugify } from "../src/lib/utils";
import { DEFAULT_SETTINGS } from "../src/lib/default-settings";
import { ACCESSORIES } from "./seed-data/accessories";
import { GAMES } from "./seed-data/games";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const azn = (n: number) => n * 100;

const CATEGORIES = [
  ["Maus", "mouse", "Yüngül simsiz modellərdən çoxdüyməli mauslara qədər."],
  ["Klaviatura", "keyboard", "Mexaniki, optik və maqnit switch-li klaviaturalar."],
  ["Qulaqlıq", "headset", "Addım səslərini aydın eşitdirən gaming qulaqlıqları."],
  ["Mousepad", "mousepad", "Sürət və nəzarət üçün parça səthlər."],
  ["Gaming setlər", "set", "Bir-birinə uyğun seçilmiş hazır paketlər."],
  ["Mikrofon", "mic", "Yayım, Discord və səsyazma üçün."],
  ["Kabel və adapterlər", "cable", "Setup-ı tamamlayan xırda detallar."],
  ["Steam oyunları", "game", "Hekayə oyunları kataloqu."],
] as const;
const BRANDS = ["Razer", "Logitech", "Aula", "Bloody", "Attack Shark", "ATK", "HyperX", "Digər"];

/** Təkrar işə salmaq təhlükəsizdir: mövcud yazılar və admin dəyişiklikləri üzərinə yazılmır. */
async function main() {
  for (const [i, [name, art, description]] of CATEGORIES.entries()) {
    const slug = slugify(name);
    await db.category.upsert({
      where: { slug },
      update: {},
      create: { name, slug, art, description, sortOrder: i },
    });
  }
  for (const [i, name] of BRANDS.entries()) {
    const slug = slugify(name);
    await db.brand.upsert({ where: { slug }, update: {}, create: { name, slug, sortOrder: i } });
  }
  const categories = new Map((await db.category.findMany()).map((c) => [c.slug, c.id]));
  const brands = new Map((await db.brand.findMany()).map((b) => [b.slug, b.id]));
  const must = (m: Map<string, string>, k: string) => {
    const v = m.get(k);
    if (!v) throw new Error(`Seed: "${k}" tapılmadı`);
    return v;
  };

  for (const [i, a] of ACCESSORIES.entries()) {
    const price = azn(a.price),
      oldPrice = a.old ? azn(a.old) : null;
    const slug = slugify(a.name);
    await db.product.upsert({
      where: { sku: a.sku },
      update: {},
      create: {
        name: a.name,
        slug,
        sku: a.sku,
        status: "ACTIVE",
        brandId: must(brands, a.brand),
        categoryId: must(categories, a.category),
        price,
        oldPrice,
        discountPercent: discountPercent(price, oldPrice),
        stock: a.variants ? a.variants.reduce((s, v) => s + v.stock, 0) : a.stock,
        shortDescription: a.short,
        description: `${a.short}\n\nQutunun içi və rəng seçimləri partiyaya görə dəyişə bilər. Dəqiqləşdirmək istədiyiniz sual varsa, sifarişdən əvvəl bizə yazın.`,
        specs: a.specs.map(([label, value]) => ({ label, value })),
        colors: a.colors ?? [],
        switchType: a.sw,
        sensorType: a.sensor,
        dpi: a.dpi,
        connectivity: a.conn,
        warrantyMonths: a.warranty ?? 0,
        isFeatured: a.tags?.includes("featured") ?? false,
        isBestseller: a.tags?.includes("best") ?? false,
        isNew: a.tags?.includes("new") ?? false,
        isCampaign: a.tags?.includes("campaign") ?? false,
        createdAt: new Date(Date.now() - i * 60_000),
        variants: {
          create: a.variants?.map((v, n) => ({
            name: v.name,
            sku: `${a.sku}-${n + 1}`,
            colorHex: v.hex,
            priceDelta: azn(v.delta ?? 0),
            stock: v.stock,
            sortOrder: n,
          })),
        },
      },
    });
  }

  for (const [i, g] of GAMES.entries()) {
    const slug = slugify(g.name);
    await db.product.upsert({
      where: { slug },
      update: {},
      create: {
        kind: "GAME",
        name: g.name,
        slug,
        sku: `GAME-${g.app ?? slug.toUpperCase()}`,
        status: "ACTIVE",
        categoryId: must(categories, "steam-oyunlari"),
        price: azn(g.price),
        stock: 0,
        shortDescription: g.text,
        description: g.text,
        isFeatured: g.featured,
        createdAt: new Date(Date.now() - (100 + i) * 60_000),
        // Satış hüququ təsdiqlənənə qədər bütün oyunlar kataloq rejimindədir.
        game: {
          create: {
            developer: g.dev,
            publisher: g.pub,
            releaseDate: new Date(g.date),
            genres: g.genres,
            platforms: ["Windows"],
            languages: ["İngilis"],
            steamAppId: g.app,
            steamUrl: g.app ? `https://store.steampowered.com/app/${g.app}/` : null,
            licenseStatus: "CATALOG_ONLY",
          },
        },
      },
    });
  }

  const sections = [
    ["BRANDS", "Brendlər", "", 12],
    ["CATEGORIES", "Nə axtarırsan?", "", 8],
    ["WEEKLY", "Həftənin məhsulları", "Bu həftə seçdiyimiz modellər", 8],
    ["CAMPAIGNS", "Kampaniyalar", "Köhnə qiymətlə müqayisə et", 8],
    ["BESTSELLERS", "Ən çox satılanlar", "", 8],
    ["NEW_ARRIVALS", "Yeni gələnlər", "", 8],
    ["BUNDLES", "Gaming setup paketləri", "Bir-birinə uyğun hazır dəstlər", 3],
    ["STEAM", "Steam oyunları", "Hekayəsi yadda qalan oyunların kataloqu", 6],
    ["FAQ", "Tez-tez verilən suallar", "", 5],
    ["WHATSAPP", "Seçim edə bilmirsən?", "Büdcəni və oynadığın oyunları yaz, uyğun setup təklif edək.", 1],
  ] as const;
  for (const [i, [type, title, subtitle, itemLimit]] of sections.entries()) {
    await db.homeSection.upsert({
      where: { type },
      update: {},
      create: { type, title, subtitle, itemLimit, sortOrder: i },
    });
  }

  if ((await db.banner.count()) === 0) {
    await db.banner.createMany({
      data: [
        {
          placement: "HERO",
          title: "Gaming setup-ını yenilə",
          subtitle: "Mouse, keyboard, headset və mousepad-lər",
          ctaText: "Məhsullara bax",
          ctaHref: "/mehsullar",
          sortOrder: 0,
        },
        {
          placement: "CAMPAIGN",
          title: "Hazır setup-la daha sərfəli",
          subtitle: "Klaviatura, maus və mousepad bir paketdə.",
          ctaText: "Setlərə bax",
          ctaHref: "/kateqoriya/gaming-setler",
          sortOrder: 0,
        },
        {
          placement: "CAMPAIGN",
          title: "Endirimli məhsullar",
          subtitle: "Köhnə qiyməti silinmiş bütün modellər.",
          ctaText: "Endirimlər",
          ctaHref: "/kampaniyalar",
          sortOrder: 1,
        },
        {
          placement: "TOPBAR",
          title: "Bakı daxilində çatdırılma 150 ₼-dan yuxarı pulsuzdur",
          ctaHref: "/melumat/catdirilma-ve-qaytarilma",
          sortOrder: 0,
        },
      ],
    });
  }
  await db.coupon.upsert({
    where: { code: "GAMER10" },
    update: {},
    create: { code: "GAMER10", type: "PERCENT", value: 10, minSubtotal: azn(100), usageLimit: 100 },
  });
  await db.siteSetting.upsert({
    where: { key: "site" },
    update: {},
    create: { key: "site", data: DEFAULT_SETTINGS },
  });

  console.log(`Seed tamamlandı: ${ACCESSORIES.length} aksesuar, ${GAMES.length} oyun.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
