import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/store/auth-card";
import { LoginForm } from "@/components/store/auth-forms";
import { isInternalPath } from "@/lib/utils";
import { getUser } from "@/server/auth";

export const metadata: Metadata = { title: "Hesaba giriş", robots: { index: false } };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const target = isInternalPath(next) ? next : undefined;
  if (await getUser()) redirect(target ?? "/hesab");
  return (
    <AuthCard title="Hesaba giriş">
      <LoginForm next={target} />
    </AuthCard>
  );
}
