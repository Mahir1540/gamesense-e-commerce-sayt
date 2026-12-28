import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/store/auth-card";
import { ResetForm } from "@/components/store/auth-forms";

export const metadata: Metadata = { title: "Yeni şifrə", robots: { index: false }, referrer: "no-referrer" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;
  if (typeof token !== "string") redirect("/sifremi-unutdum");
  return (
    <AuthCard title="Yeni şifrə">
      <ResetForm token={token} />
    </AuthCard>
  );
}
