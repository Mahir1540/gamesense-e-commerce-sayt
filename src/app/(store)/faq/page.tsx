import type { Metadata } from "next";
import { FaqList } from "@/components/store/faq-list";
import { JsonLd } from "@/components/store/json-ld";
import { PageShell } from "@/components/store/page-shell";
import { getSettings } from "@/server/settings";

export const metadata: Metadata = {
  title: "Tez-tez verilən suallar",
  description: "Sifariş, çatdırılma, zəmanət və Steam oyunları haqqında cavablar.",
  alternates: { canonical: "/faq" },
};

export default async function Page() {
  const { faqs } = await getSettings();
  return (
    <PageShell narrow title="Tez-tez verilən suallar">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
      <FaqList items={faqs} />
    </PageShell>
  );
}
