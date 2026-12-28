"use client";

import { useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { SimpleForm } from "@/components/simple-form";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import {
  changePassword,
  deleteAddress,
  makeDefaultAddress,
  saveAddress,
  updateProfile,
} from "@/features/account/actions";
import { addressSchema, passwordSchema, profileSchema } from "@/lib/schemas";

export const ProfileForm = ({ name, phone }: { name: string; phone: string }) => (
  <SimpleForm
    fields={[
      { name: "name", label: "Ad və soyad", autoComplete: "name" },
      { name: "phone", label: "Telefon", type: "tel", autoComplete: "tel" },
    ]}
    defaults={{ name, phone }}
    resolver={zodResolver(profileSchema)}
    submit="Yadda saxla"
    success="Profil yeniləndi"
    action={updateProfile}
  />
);

export const PasswordForm = () => (
  <SimpleForm
    fields={[
      { name: "current", label: "Hazırkı şifrə", type: "password", autoComplete: "current-password" },
      {
        name: "next",
        label: "Yeni şifrə",
        type: "password",
        autoComplete: "new-password",
        hint: "Ən azı 8 simvol, hərf və rəqəm",
      },
    ]}
    defaults={{ current: "", next: "" }}
    resolver={zodResolver(passwordSchema)}
    submit="Şifrəni dəyiş"
    success="Şifrə dəyişdirildi"
    reset
    action={changePassword}
  />
);

export const AddressForm = () => (
  <SimpleForm
    fields={[
      { name: "label", label: "Ad (məs. Ev, İş)" },
      { name: "city", label: "Şəhər və ya rayon", autoComplete: "address-level2" },
      { name: "line", label: "Küçə, bina, mənzil", autoComplete: "street-address" },
      { name: "isDefault", label: "Əsas ünvan olsun", type: "checkbox" },
    ]}
    defaults={{ label: "", city: "", line: "", isDefault: false }}
    resolver={zodResolver(addressSchema)}
    submit="Ünvanı əlavə et"
    success="Ünvan əlavə olundu"
    reset
    action={saveAddress}
  />
);

export function AddressActions({ id, isDefault }: { id: string; isDefault: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex gap-2">
      {!isDefault && (
        <Button
          size="sm"
          variant="secondary"
          loading={pending}
          onClick={() =>
            start(async () => {
              const r = await makeDefaultAddress(id);
              if (!r.ok) toast.error(r.error);
            })
          }
        >
          Əsas et
        </Button>
      )}
      <Confirm
        title="Ünvan silinsin?"
        description="Keçmiş sifarişlərə təsir etmir."
        confirmLabel="Ünvanı sil"
        onConfirm={async () => {
          const r = await deleteAddress(id);
          if (r.ok) toast("Ünvan silindi");
          else toast.error(r.error);
        }}
        trigger={
          <Button size="sm" variant="ghost">
            Sil
          </Button>
        }
      />
    </div>
  );
}
