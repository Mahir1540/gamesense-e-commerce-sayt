import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { NotFoundView } from "@/components/store/not-found-view";

export const metadata: Metadata = { title: "Səhifə tapılmadı" };

export default function NotFound() {
  return (
    <>
      <header className="shell border-b py-4">
        <Link href="/" aria-label="Ana səhifə" className="inline-block">
          <Logo />
        </Link>
      </header>
      <main>
        <NotFoundView />
      </main>
    </>
  );
}
