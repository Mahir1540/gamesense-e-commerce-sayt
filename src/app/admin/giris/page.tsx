import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { AdminLoginForm } from "@/components/store/auth-forms";
import { getAdmin } from "@/server/auth";

export const metadata: Metadata = { title: "Giriş" };

export default async function Page() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-sm content-center gap-6 px-4 py-10">
      <Logo />
      <h1 className="display text-2xl">Admin panelə giriş</h1>
      <div className="bg-card rounded-xl border p-6">
        <AdminLoginForm />
      </div>
    </main>
  );
}
