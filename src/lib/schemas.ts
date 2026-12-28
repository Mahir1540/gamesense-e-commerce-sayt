import { z } from "zod";
import { parseMoney } from "./money";
import { normalizePhone } from "./phone";
import { ART_KINDS, GENRES } from "./labels";

const REQUIRED = "Bu sahə vacibdir";
const text = (max: number) => z.string().trim().max(max, `Ən çox ${max} simvol`);
const required = (max: number) => text(max).min(1, REQUIRED);

/* ── Baza sahələri ─────────────────────────────────────── */
export const zMoney = z.string().transform((v, ctx) => {
  const n = parseMoney(v);
  if (n === null) {
    ctx.addIssue({ code: "custom", message: "Düzgün məbləğ yazın, məs. 129.90" });
    return z.NEVER;
  }
  return n;
});
export const zMoneyOpt = z.string().transform((v, ctx) => {
  if (!v.trim()) return null;
  const n = parseMoney(v);
  if (n === null) {
    ctx.addIssue({ code: "custom", message: "Düzgün məbləğ yazın, məs. 129.90" });
    return z.NEVER;
  }
  return n;
});
const zSignedMoney = z.string().transform((v, ctx) => {
  const trimmed = v.trim() || "0";
  const n = parseMoney(trimmed.replace(/^-/, ""));
  if (n === null) {
    ctx.addIssue({ code: "custom", message: "Düzgün məbləğ yazın" });
    return z.NEVER;
  }
  return trimmed.startsWith("-") ? -n : n;
});
const toInt = (v: string, ctx: z.RefinementCtx, min: number, max: number): number => {
  const n = Number(v);
  if (!/^-?\d+$/.test(v.trim()) || n < min || n > max) {
    ctx.addIssue({ code: "custom", message: `${min}–${max} arası tam ədəd yazın` });
    return z.NEVER;
  }
  return n;
};
export const zInt = (min = 0, max = 1_000_000) => z.string().transform((v, ctx) => toInt(v, ctx, min, max));
export const zIntOpt = (min = 0, max = 1_000_000) =>
  z.string().transform((v, ctx) => (v.trim() ? toInt(v, ctx, min, max) : null));
const zDateOpt = z.string().transform((v, ctx) => {
  if (!v.trim()) return null;
  // datetime-local dəyərləri Bakı vaxtı kimi oxunur.
  const d = new Date(v.length === 10 ? `${v}T00:00:00Z` : `${v.slice(0, 16)}:00+04:00`);
  if (Number.isNaN(d.getTime())) {
    ctx.addIssue({ code: "custom", message: "Tarix düzgün deyil" });
    return z.NEVER;
  }
  return d;
});
const zSlug = text(90).regex(/^[a-z0-9-]*$/, "Yalnız kiçik latın hərfi, rəqəm və -");
/** http(s) və ya saytdaxili yol; javascript: kimi sxemlər rədd olunur. */
const zHref = text(500).refine(
  (v) => v === "" || /^\/(?!\/)/.test(v) || /^https?:\/\//.test(v),
  "Link / və ya https:// ilə başlamalıdır",
);
const zImage = zHref;
const zEmail = z.email("Email düzgün deyil").trim().toLowerCase().max(200);
const zPhone = z.string().transform((v, ctx) => {
  const p = normalizePhone(v);
  if (!p) {
    ctx.addIssue({ code: "custom", message: "Nömrəni 050 123 45 67 formatında yazın" });
    return z.NEVER;
  }
  return p;
});
const zPassword = z
  .string()
  .min(8, "Şifrə ən azı 8 simvol olmalıdır")
  .max(200)
  .regex(/\p{L}/u, "Ən azı bir hərf olmalıdır")
  .regex(/\d/, "Ən azı bir rəqəm olmalıdır");
export const zAdminPassword = z
  .string()
  .min(12, "Admin şifrəsi ən azı 12 simvol olmalıdır")
  .max(200)
  .regex(/\p{Lu}/u, "Ən azı bir böyük hərf olmalıdır")
  .regex(/\p{Ll}/u, "Ən azı bir kiçik hərf olmalıdır")
  .regex(/\d/, "Ən azı bir rəqəm olmalıdır");

/* ── Hesab ─────────────────────────────────────────────── */
export const loginSchema = z.object({ email: zEmail, password: z.string().min(1, REQUIRED).max(200) });
export const registerSchema = z.object({
  name: required(100).min(2, "Ən azı 2 simvol"),
  email: zEmail,
  password: zPassword,
});
export const forgotSchema = z.object({ email: zEmail });
export const resetSchema = z.object({ token: z.string().min(20).max(200), password: zPassword });
export const profileSchema = z.object({
  name: required(100),
  phone: z.union([z.literal("").transform(() => null), zPhone]),
});
export const passwordSchema = z.object({ current: z.string().min(1, REQUIRED).max(200), next: zPassword });
export const adminPasswordSchema = z
  .object({
    current: z.string().min(1, REQUIRED).max(200),
    next: zAdminPassword,
    repeat: z.string().max(200),
  })
  .refine((v) => v.next === v.repeat, { path: ["repeat"], message: "Şifrələr eyni deyil" })
  .refine((v) => v.next !== v.current, {
    path: ["next"],
    message: "Yeni şifrə hazırkından fərqli olmalıdır",
  });
export const addressSchema = z.object({
  label: required(40),
  city: required(60),
  line: required(250),
  isDefault: z.boolean(),
});
export const newsletterSchema = z.object({ email: zEmail });
export const reviewSchema = z.object({
  productId: z.string().max(40),
  rating: z.number().int().min(1, "Ulduz seçin").max(5),
  body: text(2000).min(10, "Ən azı 10 simvol yazın"),
});

/* ── Səbət və sifariş ──────────────────────────────────── */
export const cartLineSchema = z.object({
  productId: z.string().min(1).max(40),
  variantId: z.string().max(40).nullable(),
  quantity: z.number().int().min(1).max(20),
});
export const quoteSchema = z.object({
  lines: z.array(cartLineSchema).max(50),
  couponCode: text(40).optional(),
  deliveryCode: text(40).optional(),
});
export const checkoutSchema = z.object({
  customerName: required(100).min(2, "Ad və soyadınızı yazın"),
  phone: zPhone,
  email: zEmail,
  city: text(60),
  address: text(250),
  note: text(500),
  deliveryCode: text(40),
  paymentMethod: required(40),
});
export const placeOrderSchema = checkoutSchema.extend({
  lines: z.array(cartLineSchema).min(1, "Səbət boşdur").max(50),
  couponCode: text(40).optional(),
  channel: z.enum(["WEB", "WHATSAPP"]),
  idempotencyKey: z.uuid(),
  expectedTotal: z.number().int(),
});
export const trackSchema = z.object({ number: required(20).toUpperCase(), phone: zPhone });

/* ── Admin: məhsul və oyun ─────────────────────────────── */
const zSpecs = z.array(z.object({ label: required(80), value: required(300) })).max(40);
const zImages = z.array(z.object({ url: zImage.min(1), alt: text(200) })).max(12);
const productBase = {
  name: required(160),
  slug: zSlug,
  sku: required(60),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
  price: zMoney,
  oldPrice: zMoneyOpt,
  stock: zInt(0, 100_000),
  shortDescription: text(300),
  description: text(10_000),
  isFeatured: z.boolean(),
  isBestseller: z.boolean(),
  isNew: z.boolean(),
  isCampaign: z.boolean(),
  seoTitle: text(70),
  seoDescription: text(170),
  images: zImages,
};
const oldPriceCheck = (v: { price: number; oldPrice: number | null }) =>
  v.oldPrice === null || v.oldPrice > v.price;
const oldPriceIssue = { path: ["oldPrice"], message: "Köhnə qiymət yeni qiymətdən böyük olmalıdır" };

export const productSchema = z
  .object({
    ...productBase,
    brandId: text(40),
    categoryId: required(40),
    lowStockAt: zInt(0, 1000),
    colors: z.array(required(40)).max(12),
    switchType: text(60),
    sensorType: text(60),
    dpi: zIntOpt(0, 100_000),
    connectivity: z.enum(["", "WIRED", "WIRELESS", "HYBRID"]),
    warrantyMonths: zInt(0, 120),
    specs: zSpecs,
    variants: z
      .array(
        z.object({
          id: z.string().max(40).optional(),
          name: required(80),
          sku: required(60),
          colorHex: text(7).regex(/^(#[0-9a-fA-F]{6})?$/, "#RRGGBB"),
          priceDelta: zSignedMoney,
          stock: zInt(0, 100_000),
        }),
      )
      .max(20),
  })
  .refine(oldPriceCheck, oldPriceIssue);
export type ProductForm = z.input<typeof productSchema>;
export type ProductData = z.output<typeof productSchema>;

export const gameSchema = z
  .object({
    ...productBase,
    developer: required(120),
    publisher: required(120),
    releaseDate: zDateOpt,
    genres: z.array(z.enum(GENRES)).min(1, "Ən azı bir janr seçin"),
    platforms: z.array(required(40)).min(1, "Ən azı bir platforma").max(8),
    languages: z.array(required(40)).max(40),
    steamAppId: zIntOpt(1, 100_000_000),
    steamUrl: text(300).regex(
      /^(https:\/\/store\.steampowered\.com\/.*)?$/,
      "Yalnız https://store.steampowered.com/ linki",
    ),
    licenseStatus: z.enum(["CATALOG_ONLY", "LICENSED_KEY", "OFFICIAL_GIFT"]),
    licenseNote: text(500),
    isAvailable: z.boolean(),
  })
  .refine(oldPriceCheck, oldPriceIssue)
  .refine((v) => v.licenseStatus === "CATALOG_ONLY" || v.licenseNote.length >= 5, {
    path: ["licenseNote"],
    message: "Satışı açmaq üçün müqavilə və ya distribütor istinadını yazın",
  });
export type GameForm = z.input<typeof gameSchema>;
export type GameData = z.output<typeof gameSchema>;

export const bulkSchema = z.object({
  ids: z.array(z.string().max(40)).min(1, "Məhsul seçin").max(500),
  op: z.enum(["price_percent", "price_set", "stock_set", "stock_add", "status", "delete"]),
  value: text(20),
});

/* ── Admin: sadə bölmələr ──────────────────────────────── */
export const categorySchema = z.object({
  name: required(80),
  slug: zSlug,
  description: text(500),
  art: z.enum(Object.keys(ART_KINDS) as [keyof typeof ART_KINDS]),
  imageUrl: zImage,
  sortOrder: zInt(0, 1000),
  isActive: z.boolean(),
});
export const brandSchema = z.object({
  name: required(80),
  slug: zSlug,
  logoUrl: zImage,
  sortOrder: zInt(0, 1000),
  isActive: z.boolean(),
});
export const couponSchema = z
  .object({
    code: required(40)
      .toUpperCase()
      .regex(/^[A-Z0-9_-]+$/, "Yalnız latın hərfi, rəqəm, - və _"),
    type: z.enum(["PERCENT", "FIXED"]),
    value: zMoney,
    minSubtotal: zMoneyOpt,
    usageLimit: zIntOpt(1),
    startsAt: zDateOpt,
    endsAt: zDateOpt,
    isActive: z.boolean(),
  })
  .refine((v) => v.type === "FIXED" || (v.value >= 100 && v.value <= 10_000 && v.value % 100 === 0), {
    path: ["value"],
    message: "Faiz 1–100 arası tam ədəd olmalıdır",
  });
export const bannerSchema = z.object({
  placement: z.enum(["HERO", "CAMPAIGN", "TOPBAR"]),
  title: required(120),
  subtitle: text(250),
  ctaText: text(40),
  ctaHref: zHref,
  imageUrl: zImage,
  sortOrder: zInt(0, 1000),
  startsAt: zDateOpt,
  endsAt: zDateOpt,
  isActive: z.boolean(),
});
export const homeSectionSchema = z.object({
  title: required(120),
  subtitle: text(200),
  itemLimit: zInt(1, 24),
  sortOrder: zInt(0, 1000),
  isActive: z.boolean(),
});

/* ── Sayt parametrləri ─────────────────────────────────── */
const zSocial = text(300).refine((v) => v === "" || /^https:\/\//.test(v), "https:// ilə başlamalıdır");
export const settingsFormSchema = z.object({
  logoUrl: zImage,
  phone: text(40),
  whatsapp: text(20).regex(/^\+?[\d\s()-]*$/, "Yalnız rəqəmlər"),
  email: text(200),
  address: text(250),
  workingHours: text(120),
  instagram: zSocial,
  facebook: zSocial,
  tiktok: zSocial,
  youtube: zSocial,
  deliveryRules: text(5000),
  deliveryMethods: z
    .array(
      z.object({
        code: required(40).regex(/^[a-z0-9-]+$/, "Kiçik latın hərfi, rəqəm, -"),
        name: required(80),
        price: zMoney,
        freeFrom: zMoneyOpt,
        eta: text(80),
        needsAddress: z.boolean(),
        isActive: z.boolean(),
      }),
    )
    .min(1, "Ən azı bir çatdırılma üsulu"),
  faqs: z.array(z.object({ q: required(200), a: required(2000) })).max(30),
});
export type SettingsForm = z.input<typeof settingsFormSchema>;
export type SiteSettings = z.output<typeof settingsFormSchema>;
export type DeliveryMethod = SiteSettings["deliveryMethods"][number];
