import type { z } from "zod";
import { ART_KINDS } from "@/lib/labels";
import { bannerSchema, brandSchema, categorySchema, couponSchema, homeSectionSchema } from "@/lib/schemas";

export type Values = Record<string, string | boolean>;
export type Entity = "category" | "brand" | "coupon" | "banner" | "homeSection";
export interface CrudField {
  name: string;
  label: string;
  type?: "text" | "textarea" | "number" | "checkbox" | "select" | "image" | "datetime";
  options?: Record<string, string>;
  hint?: string;
}
interface CrudConfig {
  noun: string;
  schema: z.ZodType<unknown, Values>;
  fields: CrudField[];
  defaults: Values;
  fixed?: boolean;
}

const sortOrder: CrudField = {
  name: "sortOrder",
  label: "Sıra",
  type: "number",
  hint: "Kiçik ədəd əvvəl göstərilir",
};
const isActive: CrudField = { name: "isActive", label: "Aktiv", type: "checkbox" };
const slug: CrudField = { name: "slug", label: "URL (slug)", hint: "Boş qalsa, addan yaradılır" };
const dates: CrudField[] = [
  { name: "startsAt", label: "Başlama", type: "datetime" },
  { name: "endsAt", label: "Bitmə", type: "datetime" },
];

export const CRUD: Record<Entity, CrudConfig> = {
  category: {
    noun: "kateqoriya",
    schema: categorySchema,
    fields: [
      { name: "name", label: "Ad" },
      slug,
      { name: "description", label: "Təsvir", type: "textarea" },
      {
        name: "art",
        label: "İllüstrasiya",
        type: "select",
        options: ART_KINDS,
        hint: "Şəkilsiz məhsullarda göstərilir",
      },
      { name: "imageUrl", label: "Kateqoriya şəkli", type: "image" },
      sortOrder,
      isActive,
    ],
    defaults: {
      name: "",
      slug: "",
      description: "",
      art: "set",
      imageUrl: "",
      sortOrder: "0",
      isActive: true,
    },
  },
  brand: {
    noun: "brend",
    schema: brandSchema,
    fields: [
      { name: "name", label: "Ad" },
      slug,
      {
        name: "logoUrl",
        label: "Loqo",
        type: "image",
        hint: "Yalnız istifadə hüququnuz olan loqonu yükləyin",
      },
      sortOrder,
      isActive,
    ],
    defaults: { name: "", slug: "", logoUrl: "", sortOrder: "0", isActive: true },
  },
  coupon: {
    noun: "kupon",
    schema: couponSchema,
    fields: [
      { name: "code", label: "Kod" },
      { name: "type", label: "Növ", type: "select", options: { PERCENT: "Faiz (%)", FIXED: "Məbləğ (₼)" } },
      { name: "value", label: "Dəyər", hint: "Faiz üçün 10, məbləğ üçün 15.00" },
      { name: "minSubtotal", label: "Minimum səbət, ₼" },
      { name: "usageLimit", label: "İstifadə limiti", type: "number", hint: "Boş: limitsiz" },
      ...dates,
      isActive,
    ],
    defaults: {
      code: "",
      type: "PERCENT",
      value: "",
      minSubtotal: "",
      usageLimit: "",
      startsAt: "",
      endsAt: "",
      isActive: true,
    },
  },
  banner: {
    noun: "banner",
    schema: bannerSchema,
    fields: [
      {
        name: "placement",
        label: "Yer",
        type: "select",
        options: { HERO: "Ana səhifə, əsas", CAMPAIGN: "Kampaniyalar bölməsi", TOPBAR: "Üst elan paneli" },
      },
      { name: "title", label: "Başlıq" },
      { name: "subtitle", label: "Alt mətn", type: "textarea" },
      { name: "ctaText", label: "Düymə mətni" },
      { name: "ctaHref", label: "Link", hint: "/mehsullar və ya https://…" },
      { name: "imageUrl", label: "Şəkil", type: "image" },
      sortOrder,
      ...dates,
      isActive,
    ],
    defaults: {
      placement: "HERO",
      title: "",
      subtitle: "",
      ctaText: "",
      ctaHref: "",
      imageUrl: "",
      sortOrder: "0",
      startsAt: "",
      endsAt: "",
      isActive: true,
    },
  },
  homeSection: {
    noun: "bölmə",
    schema: homeSectionSchema,
    fixed: true,
    fields: [
      { name: "title", label: "Başlıq" },
      { name: "subtitle", label: "Alt mətn" },
      { name: "itemLimit", label: "Göstərilən say", type: "number" },
      sortOrder,
      isActive,
    ],
    defaults: { title: "", subtitle: "", itemLimit: "8", sortOrder: "0", isActive: true },
  },
};
