import type { Metadata } from "next";
import { PageShell } from "@/components/store/page-shell";
import { CompareView } from "@/components/store/list-views";

export const metadata: Metadata = { title: "Müqayisə", robots: { index: false } };

export default function Page() {
  return (
    <PageShell title="Müqayisə" text="Fərqli göstəricilər qalın yazılıb.">
      <CompareView />
    </PageShell>
  );
}
