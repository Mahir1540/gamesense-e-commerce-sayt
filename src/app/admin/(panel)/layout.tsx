import { cookies } from "next/headers";
import { AdminShell } from "@/components/admin/shell";
import { requireAdminPage } from "@/server/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const [admin, jar] = await Promise.all([requireAdminPage(), cookies()]);
  return (
    <AdminShell email={admin.email} light={jar.get("gs_theme")?.value === "light"}>
      {children}
    </AdminShell>
  );
}
