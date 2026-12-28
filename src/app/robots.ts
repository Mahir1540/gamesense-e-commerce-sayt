import type { MetadataRoute } from "next";
import { appUrl } from "@/server/request";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/hesab", "/sebet", "/sifaris/", "/giris", "/qeydiyyat"],
    },
    sitemap: `${appUrl()}/sitemap.xml`,
  };
}
