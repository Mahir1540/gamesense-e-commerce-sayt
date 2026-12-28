import Link from "next/link";
import { Button } from "@/components/ui/button";

export const NotFoundView = () => (
  <div className="shell grid min-h-[60vh] place-content-center justify-items-center gap-4 py-16 text-center">
    <p className="display text-accent text-8xl italic">404</p>
    <h1 className="display text-2xl">Bu səhifə tapılmadı</h1>
    <p className="text-muted-foreground max-w-md">Link köhnəlib və ya məhsul satışdan çıxarılıb.</p>
    <div className="flex flex-wrap justify-center gap-3">
      <Button asChild>
        <Link href="/mehsullar">Məhsullara bax</Link>
      </Button>
      <Button asChild variant="outline">
        <Link href="/">Ana səhifə</Link>
      </Button>
    </div>
  </div>
);
