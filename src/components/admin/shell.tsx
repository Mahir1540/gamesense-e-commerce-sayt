"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  BadgePercent,
  ExternalLink,
  FolderTree,
  Gamepad2,
  History,
  KeyRound,
  Images,
  LayoutDashboard,
  LayoutList,
  LogOut,
  Mail,
  Menu,
  Moon,
  Package,
  Settings,
  ShoppingBag,
  Star,
  Sun,
  Tag,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { adminLogout } from "@/features/auth/actions";
import { cn } from "@/lib/utils";

const GROUPS = [
  {
    title: "Satış",
    links: [
      ["/admin", "İcmal", LayoutDashboard],
      ["/admin/sifarisler", "Sifarişlər", ShoppingBag],
      ["/admin/kuponlar", "Kuponlar", BadgePercent],
    ],
  },
  {
    title: "Kataloq",
    links: [
      ["/admin/mehsullar", "Məhsullar", Package],
      ["/admin/oyunlar", "Steam oyunları", Gamepad2],
      ["/admin/kateqoriyalar", "Kateqoriyalar", FolderTree],
      ["/admin/brendler", "Brendlər", Tag],
      ["/admin/reyler", "Rəylər", Star],
    ],
  },
  {
    title: "Sayt",
    links: [
      ["/admin/bannerler", "Bannerlər", Images],
      ["/admin/ana-sehife", "Ana səhifə", LayoutList],
      ["/admin/abuneler", "Abunəçilər", Mail],
      ["/admin/parametrler", "Parametrlər", Settings],
      ["/admin/jurnal", "Jurnal", History],
      ["/admin/sifre", "Şifrə", KeyRound],
    ],
  },
] as const;

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin bölmələri" className="grid gap-5">
      {GROUPS.map((g) => (
        <div key={g.title}>
          <p className="text-muted-foreground mb-1 px-3 text-xs">{g.title}</p>
          {g.links.map(([href, label, Icon]) => {
            const active = href === "/admin" ? path === href : path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-medium",
                  active ? "bg-primary text-white" : "hover:bg-raised",
                )}
              >
                <Icon className="size-4.5" aria-hidden />
                {label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

function ThemeToggle({ light }: { light: boolean }) {
  const router = useRouter();
  const toggle = () => {
    const next = light ? "dark" : "light";
    document.cookie = `gs_theme=${next}; path=/admin; max-age=31536000; samesite=lax`;
    document.documentElement.dataset.theme = next;
    router.refresh();
  };
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label={light ? "Tünd görünüş" : "Açıq görünüş"}>
      {light ? <Moon aria-hidden /> : <Sun aria-hidden />}
    </Button>
  );
}

export function AdminShell({
  light,
  email,
  children,
}: {
  light: boolean;
  email: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="bg-card sticky top-0 hidden h-dvh overflow-y-auto border-r p-4 lg:block">
        <Link href="/admin" className="mb-6 block px-2">
          <Logo className="h-7" />
        </Link>
        <Nav />
      </aside>
      <div className="min-w-0">
        <header className="bg-card sticky top-0 z-30 flex h-14 items-center gap-1 border-b px-3 lg:px-6">
          <Dialog
            side="left"
            title="Bölmələr"
            open={open}
            onOpenChange={setOpen}
            trigger={
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menyunu aç">
                <Menu aria-hidden />
              </Button>
            }
          >
            <Nav onNavigate={() => setOpen(false)} />
          </Dialog>
          <span className="text-muted-foreground mr-auto truncate text-sm">{email}</span>
          <Button asChild variant="ghost" size="sm">
            <a href="/" target="_blank" rel="noopener">
              <ExternalLink aria-hidden /> <span className="hidden sm:inline">Sayta bax</span>
            </a>
          </Button>
          <ThemeToggle light={light} />
          <form action={adminLogout}>
            <Button type="submit" variant="ghost" size="icon" aria-label="Çıxış">
              <LogOut aria-hidden />
            </Button>
          </form>
        </header>
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
