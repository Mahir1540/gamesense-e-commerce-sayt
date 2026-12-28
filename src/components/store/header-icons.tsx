"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { GitCompareArrows, Heart, Home, LayoutGrid, ShoppingCart, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCartCount } from "@/stores/cart";
import { useCompare, useWishlist } from "@/stores/lists";

const Count = ({ n }: { n: number }) =>
  n > 0 ? (
    <span className="bg-primary absolute -top-1 -right-1.5 grid h-4.5 min-w-4.5 place-items-center rounded-full px-1 text-[11px] font-bold text-white tabular-nums">
      {n > 99 ? "99+" : n}
    </span>
  ) : null;

function IconLink({
  href,
  label,
  count = 0,
  children,
  className,
}: {
  href: string;
  label: string;
  count?: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={count ? `${label} (${count})` : label}
      className={cn(
        "text-muted-foreground hover:text-foreground flex min-w-11 flex-col items-center gap-0.5 rounded-md py-1.5 text-xs [&_svg]:size-5.5",
        className,
      )}
    >
      <span className="text-foreground relative">
        {children}
        <Count n={count} />
      </span>
      <span className="hidden xl:block">{label}</span>
    </Link>
  );
}

export function HeaderIcons({ loggedIn }: { loggedIn: boolean }) {
  return (
    <nav aria-label="Hesab və səbət" className="flex items-center gap-1 xl:gap-4">
      <IconLink href={loggedIn ? "/hesab" : "/giris"} label="Hesabım" className="hidden lg:flex">
        <User />
      </IconLink>
      <IconLink
        href="/secilmisler"
        label="Seçilmişlər"
        count={useWishlist().length}
        className="hidden lg:flex"
      >
        <Heart />
      </IconLink>
      <IconLink href="/muqayise" label="Müqayisə" count={useCompare().length}>
        <GitCompareArrows />
      </IconLink>
      <IconLink href="/sebet" label="Səbət" count={useCartCount()}>
        <ShoppingCart />
      </IconLink>
    </nav>
  );
}

export function MobileNav({ loggedIn }: { loggedIn: boolean }) {
  const path = usePathname();
  const cart = useCartCount();
  const wish = useWishlist().length;
  const items = [
    { href: "/", label: "Ana səhifə", icon: <Home />, n: 0 },
    { href: "/mehsullar", label: "Məhsullar", icon: <LayoutGrid />, n: 0 },
    { href: "/sebet", label: "Səbət", icon: <ShoppingCart />, n: cart },
    { href: "/secilmisler", label: "Seçilmişlər", icon: <Heart />, n: wish },
    { href: loggedIn ? "/hesab" : "/giris", label: "Hesab", icon: <User />, n: 0 },
  ];
  return (
    <nav
      aria-label="Mobil naviqasiya"
      className="bg-card fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {items.map((i) => {
        const active = i.href === "/" ? path === "/" : path.startsWith(i.href);
        return (
          <Link
            key={i.label}
            href={i.href}
            aria-current={active ? "page" : undefined}
            aria-label={i.n ? `${i.label} (${i.n})` : i.label}
            className={cn(
              "flex h-14 flex-col items-center justify-center gap-1 text-[11px] [&_svg]:size-5",
              active ? "text-accent font-semibold" : "text-muted-foreground",
            )}
          >
            <span className="relative">
              {i.icon}
              <Count n={i.n} />
            </span>
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
