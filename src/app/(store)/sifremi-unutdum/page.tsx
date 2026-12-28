import type { Metadata } from "next";
import { AuthCard } from "@/components/store/auth-card";
import { ForgotForm } from "@/components/store/auth-forms";

export const metadata: Metadata = { title: "Şifrəni yenilə", robots: { index: false } };

export default function Page() {
  return (
    <AuthCard title="Şifrəni yenilə">
      <ForgotForm />
    </AuthCard>
  );
}
