import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/store/auth-card";
import { RegisterForm } from "@/components/store/auth-forms";
import { isInternalPath } from "@/lib/utils";
import { getUser } from "@/server/auth";

export const metadata: Metadata = { title: "Qeydiyyat", robots: { index: false } };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const target = isInternalPath(next) ? next : undefined;
  if (await getUser()) redirect(target ?? "/hesab");
  return (
    <AuthCard title="Qeydiyyat">
      <RegisterForm next={target} />
    </AuthCard>
  );
}
