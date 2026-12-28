import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";
import { PageHead } from "@/components/admin/ui";
import { moneyInput } from "@/lib/money";
import { requireAdminPage } from "@/server/auth";
import { getSettings } from "@/server/settings";

export const metadata: Metadata = { title: "Parametrlər" };

export default async function Page() {
  await requireAdminPage();
  const s = await getSettings();
  return (
    <>
      <PageHead title="Sayt parametrləri" />
      <SettingsForm
        defaults={{
          ...s,
          deliveryMethods: s.deliveryMethods.map((m) => ({
            ...m,
            price: moneyInput(m.price),
            freeFrom: moneyInput(m.freeFrom),
          })),
        }}
      />
    </>
  );
}
