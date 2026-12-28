import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: { default: "Admin panel", template: "%s | GameSense Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminRoot({ children }: { children: React.ReactNode }) {
  const light = (await cookies()).get("gs_theme")?.value === "light";
  return <Providers theme={light ? "light" : "dark"}>{children}</Providers>;
}
