import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { appUrl } from "@/server/request";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: { default: "GameSense: gaming maus, klaviatura və qulaqlıqlar", template: "%s | GameSense" },
  description:
    "Gaming maus, klaviatura, qulaqlıq, mousepad və hazır setlər. Razer, Logitech, Aula, HyperX, Attack Shark. Bakı daxilində və regionlara çatdırılma.",
  openGraph: { siteName: "GameSense", locale: "az_AZ", type: "website" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#060a14" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Nonce-lu CSP üçün hər səhifə sorğu zamanı render olunur; x-theme yalnız admin paneldə "light" ola bilər.
  const theme = (await headers()).get("x-theme") === "light" ? "light" : "dark";
  return (
    <html lang="az" data-theme={theme} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
