"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  ["/hesab", "Profil"],
  ["/hesab/sifarisler", "Sifarişlər"],
  ["/hesab/unvanlar", "Ünvanlar"],
  ["/secilmisler", "Seçilmişlər"],
  ["/hesab/sifre", "Şifrə"],
] as const;

export function AccountNav() {
  const path = usePathname();
  return (
    <nav
      aria-label="Hesab bölmələri"
      className="scroll-row -mx-4 flex gap-1 px-4 lg:mx-0 lg:flex-col lg:px-0"
    >
      {LINKS.map(([href, label]) => {
        const active = href === "/hesab" ? path === href : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-md px-3.5 py-2.5 text-sm font-medium whitespace-nowrap",
              active ? "bg-raised text-accent" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
