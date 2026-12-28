import type { Metadata } from "next";
import { PageShell } from "@/components/store/page-shell";
import { WhatsAppIcon } from "@/components/store/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { whatsappUrl } from "@/lib/phone";
import { getSettings } from "@/server/settings";

export const metadata: Metadata = {
  title: "Əlaqə",
  description: "GameSense ilə əlaqə: telefon, WhatsApp, ünvan və iş saatları.",
  alternates: { canonical: "/elaqe" },
};

export default async function Page() {
  const s = await getSettings();
  const rows: [string, React.ReactNode][] = [
    [
      "Telefon",
      s.phone && (
        <a className="text-accent underline" href={`tel:${s.phone.replace(/[^\d+]/g, "")}`}>
          {s.phone}
        </a>
      ),
    ],
    [
      "Email",
      s.email && (
        <a className="text-accent underline" href={`mailto:${s.email}`}>
          {s.email}
        </a>
      ),
    ],
    [
      "Instagram",
      s.instagram && (
        <a className="text-accent underline" href={s.instagram} target="_blank" rel="noopener noreferrer">
          {s.instagram.replace(/^https:\/\/(www\.)?/, "")}
        </a>
      ),
    ],
    ["Ünvan", s.address],
    ["İş saatları", s.workingHours],
  ];
  return (
    <PageShell narrow title="Əlaqə" text="Sifariş haqqında yazırsınızsa, sifariş nömrəsini də göndərin.">
      <dl className="divide-y border-y">
        {rows
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="grid grid-cols-[8rem_1fr] py-4">
              <dt className="text-muted-foreground">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
      </dl>
      {s.whatsapp && (
        <Button asChild variant="whatsapp" size="lg" className="mt-6">
          <a href={whatsappUrl(s.whatsapp, "Salam!")} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon /> WhatsApp-da yaz
          </a>
        </Button>
      )}
    </PageShell>
  );
}
