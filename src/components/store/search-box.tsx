"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { api } from "@/lib/fetcher";
import { formatMoney } from "@/lib/money";
import type { ProductCard } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ProductImage } from "./product-image";

export function SearchBox({ className }: { className?: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setTerm(text.trim()), 220);
    return () => clearTimeout(t);
  }, [text]);

  const { data, isFetching } = useQuery({
    queryKey: ["suggest", term],
    queryFn: ({ signal }) => api<{ items: ProductCard[] }>(`/api/search?q=${encodeURIComponent(term)}`, { signal }),
    enabled: term.length >= 2,
  });
  const show = open && term.length >= 2;

  return (
    <form
      ref={box} role="search" className={cn("relative", className)}
      onSubmit={(e) => { e.preventDefault(); setOpen(false); if (text.trim()) router.push(`/mehsullar?q=${encodeURIComponent(text.trim())}`); }}
      onBlur={(e) => { if (!box.current?.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
    >
      <input
        type="search" value={text} aria-label="Məhsul axtar" placeholder="Maus, klaviatura, SKU…" autoComplete="off" enterKeyHint="search"
        onChange={(e) => { setText(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
        className="h-11 w-full rounded-md border border-input bg-card pr-12 pl-4 text-base placeholder:text-muted-foreground hover:border-accent/60 md:text-sm"
      />
      <button type="submit" aria-label="Axtar" className="absolute top-0 right-0 grid size-11 place-items-center text-muted-foreground hover:text-accent"><Search className="size-5" /></button>
      {show && (
        <div className="absolute inset-x-0 top-full z-50 mt-1.5 overflow-hidden rounded-lg border bg-card shadow-2xl" aria-live="polite">
          {data?.items.map((p) => (
            <Link key={p.id} href={p.href} onClick={() => setOpen(false)} className="flex items-center gap-3 px-3 py-2 hover:bg-raised focus-visible:bg-raised">
              <ProductImage src={p.image} alt="" art={p.art === "game" ? "set" : p.art} sizes="44px" className="size-11 shrink-0 rounded" />
              <span className="min-w-0 grow truncate text-sm">{p.name}</span>
              <span className="text-sm font-semibold whitespace-nowrap">{formatMoney(p.price)}</span>
            </Link>
          ))}
          {!data && isFetching && <p className="px-4 py-3 text-sm text-muted-foreground">Axtarılır…</p>}
          {data?.items.length === 0 && <p className="px-4 py-3 text-sm text-muted-foreground">“{term}” üzrə nəticə yoxdur. Brend və ya model adını yoxlayın.</p>}
          {!!data?.items.length && <button type="submit" className="w-full border-t px-4 py-3 text-left text-sm font-semibold text-accent hover:bg-raised">Bütün nəticələrə bax</button>}
        </div>
      )}
    </form>
  );
}
