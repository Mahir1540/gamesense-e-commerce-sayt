import "server-only";
import { cache } from "react";
import type { SiteSettings } from "@/lib/schemas";
import { DEFAULT_SETTINGS } from "@/lib/default-settings";
import { cached } from "./cache";
import { db } from "./db";

export const SETTINGS_KEY = "site";

export const getSettings = cache(() =>
  cached("settings", async (): Promise<SiteSettings> => {
    const row = await db.siteSetting.findUnique({ where: { key: SETTINGS_KEY } });
    return { ...DEFAULT_SETTINGS, ...(row?.data as Partial<SiteSettings> | undefined) };
  }),
);
