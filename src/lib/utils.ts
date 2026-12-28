import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const AZ_MAP: Record<string, string> = {
  ə: "e",
  ı: "i",
  ö: "o",
  ü: "u",
  ş: "s",
  ç: "c",
  ğ: "g",
  "’": "",
  "'": "",
};

export function slugify(input: string): string {
  return input
    .toLocaleLowerCase("az")
    .replace(/[əıöüşçğ’']/g, (c) => AZ_MAP[c] ?? c)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

const MONTHS = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avqust",
  "sentyabr",
  "oktyabr",
  "noyabr",
  "dekabr",
];

// Vaxt zonası və ICU-dan asılı olmayan tarix: server və brauzerdə eyni nəticə verir (Bakı, UTC+4).
export function formatDate(value: Date | string, withTime = false): string {
  const d = new Date(new Date(value).getTime() + 4 * 3600_000);
  const date = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  if (!withTime) return date;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

export function isInternalPath(path: unknown): path is string {
  return typeof path === "string" && /^\/(?![/\\])/.test(path);
}
