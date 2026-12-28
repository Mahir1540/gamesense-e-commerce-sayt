import type { Metadata } from "next";
import { CheckoutForm } from "@/components/store/checkout-form";
import { PageShell } from "@/components/store/page-shell";
import { getUser } from "@/server/auth";
import { db } from "@/server/db";
import { getSettings } from "@/server/settings";

export const metadata: Metadata = { title: "Sifarişin rəsmiləşdirilməsi", robots: { index: false } };

export default async function Page() {
  const [user, settings] = await Promise.all([getUser(), getSettings()]);
  const addresses = user
    ? await db.address.findMany({
        where: { userId: user.id },
        orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
        select: { id: true, label: true, city: true, line: true },
      })
    : [];
  return (
    <PageShell title="Sifarişin rəsmiləşdirilməsi">
      <CheckoutForm
        whatsapp={Boolean(settings.whatsapp)}
        defaults={{
          customerName: user?.name ?? "",
          phone: user?.phone ?? "",
          email: user?.email ?? "",
          addresses,
        }}
      />
    </PageShell>
  );
}
