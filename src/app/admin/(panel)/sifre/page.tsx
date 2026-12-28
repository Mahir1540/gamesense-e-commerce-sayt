import type { Metadata } from "next";
import { AdminPasswordForm } from "@/components/admin/password-form";
import { PageHead, Panel } from "@/components/admin/ui";
import { requireAdminPage } from "@/server/auth";

export const metadata: Metadata = { title: "Şifrə" };

export default async function Page() {
  const admin = await requireAdminPage();
  return (
    <>
      <PageHead
        title="Şifrəni dəyiş"
        text={`${admin.email} hesabı. Digər cihazlardakı girişlər bağlanacaq.`}
      />
      <Panel className="max-w-md">
        <AdminPasswordForm />
      </Panel>
    </>
  );
}
