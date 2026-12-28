import type { Metadata } from "next";
import { PageShell } from "@/components/store/page-shell";
import { CartView } from "@/components/store/cart-view";

export const metadata: Metadata = { title: "Səbət", robots: { index: false } };

export default function Page() {
  return (
    <PageShell title="Səbət">
      <CartView />
    </PageShell>
  );
}
