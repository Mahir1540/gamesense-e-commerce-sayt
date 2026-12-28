import "server-only";
import { z } from "zod";
import { GENRES } from "@/lib/labels";
import { AppError } from "./errors";

const schema = z.object({
  success: z.literal(true),
  data: z.object({
    name: z.string(),
    short_description: z.string().default(""),
    supported_languages: z.string().default(""),
    header_image: z.url(),
    developers: z.array(z.string()).default([]),
    publishers: z.array(z.string()).default([]),
    platforms: z.object({ windows: z.boolean(), mac: z.boolean(), linux: z.boolean() }),
    genres: z.array(z.object({ description: z.string() })).default([]),
    release_date: z.object({ date: z.string() }).optional(),
  }),
});

const strip = (html: string) =>
  html
    .replace(/<br\s*\/?>.*$/i, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\*/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();

/** Rəsmi Steam mağaza API-sindən oyun məlumatı. Yalnız admin sorğusu ilə çağırılır, qiymət və lisenziyaya toxunmur. */
export async function fetchSteamApp(appId: number) {
  let json: Record<string, unknown>;
  try {
    const res = await fetch(`https://store.steampowered.com/api/appdetails?appids=${appId}&l=english&cc=az`, {
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(String(res.status));
    json = (await res.json()) as Record<string, unknown>;
  } catch (error) {
    console.error("[steam]", error);
    throw new AppError("Steam cavab vermədi. Bir az sonra yenidən cəhd edin.", 502);
  }
  const parsed = schema.safeParse(json[String(appId)]);
  if (!parsed.success) throw new AppError("Bu App ID üzrə Steam məlumatı tapılmadı.", 404);
  const d = parsed.data.data;
  const known = new Set<string>(GENRES);
  const date = d.release_date ? new Date(`${d.release_date.date} UTC`) : null;
  return {
    name: d.name,
    shortDescription: strip(d.short_description).slice(0, 300),
    developer: d.developers.join(", ").slice(0, 120),
    publisher: d.publishers.join(", ").slice(0, 120),
    genres: d.genres.map((g) => g.description).filter((g) => known.has(g)),
    platforms: [
      d.platforms.windows && "Windows",
      d.platforms.mac && "macOS",
      d.platforms.linux && "Linux",
    ].filter((p): p is string => Boolean(p)),
    languages: strip(d.supported_languages)
      .split(",")
      .map((s) => s.trim().slice(0, 40))
      .filter(Boolean)
      .slice(0, 40),
    releaseDate: date && !Number.isNaN(date.getTime()) ? date.toISOString().slice(0, 10) : "",
    steamUrl: `https://store.steampowered.com/app/${appId}/`,
    imageUrl: d.header_image,
  };
}
export type SteamApp = Awaited<ReturnType<typeof fetchSteamApp>>;
