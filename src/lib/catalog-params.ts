import { parseMoney } from "./money";
import { GENRES, SORTS, type SortKey } from "./labels";

export type RawParams = Record<string, string | string[] | undefined>;

export interface CatalogFilters {
  q: string;
  categories: string[];
  brands: string[];
  colors: string[];
  switches: string[];
  sensors: string[];
  genres: string[];
  connectivity: ("WIRED" | "WIRELESS")[];
  min: number | null;
  max: number | null;
  dpi: number | null;
  inStock: boolean;
  onSale: boolean;
  sort: SortKey;
  page: number;
}

export const PAGE_SIZE = 24;
const CONNECTIVITY = { kabelli: "WIRED", simsiz: "WIRELESS" } as const;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim().slice(0, 100) ?? "";
const many = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v : v ? [v] : [])
    .map((x) => x.trim().slice(0, 60))
    .filter(Boolean)
    .slice(0, 20);
const money = (v: string) => (v ? parseMoney(v) : null);

export function parseCatalogParams(raw: RawParams): CatalogFilters {
  const sort = one(raw.sirala);
  const page = Number(one(raw.sehife));
  const dpi = Number(one(raw.dpi));
  return {
    q: one(raw.q),
    categories: many(raw.kateqoriya),
    brands: many(raw.brend),
    colors: many(raw.reng),
    switches: many(raw.switch),
    sensors: many(raw.sensor),
    genres: many(raw.janr).filter((g) => (GENRES as readonly string[]).includes(g)),
    connectivity: many(raw.baglanti).flatMap((c) =>
      c in CONNECTIVITY ? [CONNECTIVITY[c as keyof typeof CONNECTIVITY]] : [],
    ),
    min: money(one(raw.min)),
    max: money(one(raw.max)),
    dpi: Number.isInteger(dpi) && dpi > 0 && dpi <= 100_000 ? dpi : null,
    inStock: one(raw.stok) === "1",
    onSale: one(raw.endirim) === "1",
    sort: sort in SORTS ? (sort as SortKey) : "populyar",
    page: Number.isInteger(page) && page > 0 && page <= 1000 ? page : 1,
  };
}
