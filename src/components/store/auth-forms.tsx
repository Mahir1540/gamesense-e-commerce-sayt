"use client";

import Link from "next/link";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { SimpleForm } from "@/components/simple-form";
import { adminLogin, forgotPassword, login, register, resetPassword } from "@/features/auth/actions";
import { forgotSchema, loginSchema, registerSchema, resetSchema } from "@/lib/schemas";

const email = { name: "email", label: "Email", type: "email", autoComplete: "email" } as const;
const password = {
  name: "password",
  label: "Şifrə",
  type: "password",
  autoComplete: "current-password",
} as const;
const newPassword = {
  ...password,
  autoComplete: "new-password",
  hint: "Ən azı 8 simvol, hərf və rəqəm",
} as const;
const link = "text-accent underline underline-offset-4";
const withNext = (path: string, next?: string) => (next ? `${path}?next=${encodeURIComponent(next)}` : path);

export const LoginForm = ({ next }: { next?: string }) => (
  <SimpleForm
    fields={[email, password]}
    defaults={{ email: "", password: "" }}
    resolver={zodResolver(loginSchema)}
    submit="Daxil ol"
    action={(v) => login(v, next)}
  >
    <div className="flex flex-wrap justify-between gap-3 text-sm">
      <Link className={link} href="/sifremi-unutdum">
        Şifrəmi unutdum
      </Link>
      <Link className={link} href={withNext("/qeydiyyat", next)}>
        Hesab yarat
      </Link>
    </div>
  </SimpleForm>
);

export const AdminLoginForm = () => (
  <SimpleForm
    fields={[email, password]}
    defaults={{ email: "", password: "" }}
    resolver={zodResolver(loginSchema)}
    submit="Daxil ol"
    action={adminLogin}
  />
);

export const RegisterForm = ({ next }: { next?: string }) => (
  <SimpleForm
    fields={[{ name: "name", label: "Ad və soyad", autoComplete: "name" }, email, newPassword]}
    defaults={{ name: "", email: "", password: "" }}
    resolver={zodResolver(registerSchema)}
    submit="Hesab yarat"
    action={(v) => register(v, next)}
  >
    <p className="text-muted-foreground text-sm">
      Hesabınız var?{" "}
      <Link className={link} href={withNext("/giris", next)}>
        Daxil olun
      </Link>
    </p>
  </SimpleForm>
);

export function ForgotForm() {
  const [sent, setSent] = useState(false);
  if (sent)
    return (
      <p role="status">Bu email ilə hesab varsa, yeniləmə linki göndərildi. Spam qovluğunu da yoxlayın.</p>
    );
  return (
    <SimpleForm
      fields={[email]}
      defaults={{ email: "" }}
      resolver={zodResolver(forgotSchema)}
      submit="Link göndər"
      action={forgotPassword}
      onSuccess={() => setSent(true)}
    />
  );
}

export function ResetForm({ token }: { token: string }) {
  const [done, setDone] = useState(false);
  if (done)
    return (
      <p role="status">
        Şifrə yeniləndi.{" "}
        <Link className={link} href="/giris">
          Daxil olun
        </Link>
      </p>
    );
  return (
    <SimpleForm
      fields={[{ ...newPassword, label: "Yeni şifrə" }]}
      defaults={{ token, password: "" }}
      resolver={zodResolver(resetSchema)}
      submit="Şifrəni yenilə"
      action={resetPassword}
      onSuccess={() => setDone(true)}
    />
  );
}
