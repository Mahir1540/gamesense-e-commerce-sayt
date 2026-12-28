"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { SimpleForm } from "@/components/simple-form";
import { changeAdminPassword } from "@/features/admin/actions";
import { adminPasswordSchema } from "@/lib/schemas";

export const AdminPasswordForm = () => (
  <SimpleForm
    fields={[
      { name: "current", label: "Hazırkı şifrə", type: "password", autoComplete: "current-password" },
      {
        name: "next",
        label: "Yeni şifrə",
        type: "password",
        autoComplete: "new-password",
        hint: "Ən azı 12 simvol: böyük hərf, kiçik hərf və rəqəm",
      },
      { name: "repeat", label: "Yeni şifrə, təkrar", type: "password", autoComplete: "new-password" },
    ]}
    defaults={{ current: "", next: "", repeat: "" }}
    resolver={zodResolver(adminPasswordSchema)}
    submit="Şifrəni dəyiş"
    success="Şifrə dəyişdirildi"
    reset
    action={changeAdminPassword}
  />
);
