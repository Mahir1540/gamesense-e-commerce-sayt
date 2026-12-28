import type { Metadata } from "next";
import { PageShell } from "@/components/store/page-shell";
import { WishlistView } from "@/components/store/list-views";

export const metadata: Metadata = { title: "Seçilmişlər", robots: { index: false } };

export default function Page() {
  return (
    <PageShell title="Seçilmişlər">
      <WishlistView />
    </PageShell>
  );
}
