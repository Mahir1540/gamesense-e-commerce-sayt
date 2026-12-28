import type { Metadata } from "next";
import { PageShell } from "@/components/store/page-shell";
import { TrackForm } from "@/components/store/track-form";

export const metadata: Metadata = {
  title: "Sifariş izləmə",
  description: "Sifarişinizin hazırda hansı mərhələdə olduğunu yoxlayın.",
  alternates: { canonical: "/sifaris-izle" },
};

export default function Page() {
  return (
    <PageShell title="Sifariş izləmə" text="Nömrə təsdiq emailində və sifariş səhifəsində yazılıb.">
      <TrackForm />
    </PageShell>
  );
}
