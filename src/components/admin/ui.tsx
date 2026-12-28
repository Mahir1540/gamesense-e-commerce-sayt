import Link from "next/link";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";

export const PageHead = ({
  title,
  text,
  children,
}: {
  title: string;
  text?: string;
  children?: ReactNode;
}) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="display text-2xl">{title}</h1>
      {text && <p className="text-muted-foreground mt-1 max-w-2xl text-sm">{text}</p>}
    </div>
    {children && <div className="flex flex-wrap gap-2">{children}</div>}
  </div>
);

export const Table = ({ head, children }: { head: ReactNode[]; children: ReactNode }) => (
  <div className="bg-card relative overflow-x-auto rounded-xl border">
    <table className="w-full text-left text-sm [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-2.5">
      <thead className="bg-raised/60 text-muted-foreground border-b text-xs">
        <tr>
          {head.map((h, i) => (
            <th key={i} scope="col" className="font-medium whitespace-nowrap">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y">{children}</tbody>
    </table>
  </div>
);

export const Panel = ({
  title,
  children,
  className = "",
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) => (
  <section className={`bg-card rounded-xl border p-4 sm:p-5 ${className}`}>
    {title && <h2 className="mb-4 font-semibold">{title}</h2>}
    {children}
  </section>
);

export function Pager({ page, pages, href }: { page: number; pages: number; href: (n: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Səhifələr" className="mt-4 flex items-center justify-end gap-3 text-sm">
      {page > 1 && (
        <Link className={buttonVariants({ variant: "outline", size: "sm" })} href={href(page - 1)}>
          Əvvəlki
        </Link>
      )}
      <span className="text-muted-foreground">
        {page} / {pages}
      </span>
      {page < pages && (
        <Link className={buttonVariants({ variant: "outline", size: "sm" })} href={href(page + 1)}>
          Növbəti
        </Link>
      )}
    </nav>
  );
}

export type Search = Record<string, string | string[] | undefined>;
export const param = (s: Search, k: string) => {
  const v = s[k];
  return (Array.isArray(v) ? v[0] : v)?.trim().slice(0, 100) ?? "";
};
export const pageOf = (s: Search) => Math.min(5000, Math.max(1, Math.trunc(Number(param(s, "sehife"))) || 1));
export function withParams(path: string, s: Search, patch: Record<string, string>) {
  const q = new URLSearchParams();
  for (const k of Object.keys(s)) if (param(s, k)) q.set(k, param(s, k));
  for (const [k, v] of Object.entries(patch)) {
    if (v) q.set(k, v);
    else q.delete(k);
  }
  return `${path}${q.size ? `?${q}` : ""}`;
}
/** Verilənlər bazasındakı tarixi datetime-local dəyərinə çevirir (Bakı vaxtı). */
export const localInput = (d: Date | null) =>
  d ? new Date(d.getTime() + 4 * 3600_000).toISOString().slice(0, 16) : "";
