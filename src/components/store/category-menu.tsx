"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import type { NavCategory } from "@/server/catalog";
import { cn } from "@/lib/utils";
import { ProductArt } from "./product-art";

const EXTRA = [
  { href: "/kampaniyalar", label: "Kampaniyalar" },
  { href: "/sifaris-izle", label: "Sifariş izləmə" },
  { href: "/faq", label: "Suallar" },
  { href: "/elaqe", label: "Əlaqə" },
];

export function CategoryDrawer({ categories }: { categories: NavCategory[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog side="left" title="Kateqoriyalar" open={open} onOpenChange={setOpen}
      trigger={<button type="button" aria-label="Menyunu aç" className="-ml-2 grid size-11 place-items-center rounded-md hover:bg-raised lg:hidden"><Menu className="size-6" /></button>}>
      <nav aria-label="Kateqoriyalar" className="grid gap-1" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}>
        {categories.map((c) => (
          <Link key={c.id} href={c.href} className="flex items-center gap-3 rounded-md px-2 py-2 font-medium hover:bg-raised">
            <span className="size-9 overflow-hidden rounded bg-raised"><ProductArt kind={c.art === "game" ? "set" : c.art} title="" /></span>{c.name}
          </Link>
        ))}
        <hr className="my-2" />
        {EXTRA.map((l) => <Link key={l.href} href={l.href} className="rounded-md px-2 py-2.5 text-sm hover:bg-raised">{l.label}</Link>)}
      </nav>
    </Dialog>
  );
}

export function CategoryBar({ categories }: { categories: NavCategory[] }) {
  const path = usePathname();
  const links = [...categories.map((c) => ({ href: c.href, label: c.name })), { href: "/kampaniyalar", label: "Kampaniyalar" }];
  return (
    <nav aria-label="Kateqoriyalar" className="hidden border-t lg:block">
      <ul className="shell flex justify-between gap-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} aria-current={path === l.href ? "page" : undefined}
              className={cn("block border-b-2 border-transparent py-3 text-sm font-medium hover:text-accent", path === l.href && "border-primary text-accent", l.href === "/kampaniyalar" && "text-accent")}>{l.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
