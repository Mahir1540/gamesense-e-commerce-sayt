import Link from "next/link";
import { appUrl } from "@/server/request";
import { JsonLd } from "./json-ld";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  const all = [{ label: "Ana səhifə", href: "/" }, ...items];
  return (
    <nav aria-label="Yol göstəricisi" className="text-muted-foreground text-sm">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((i, n) => ({
            "@type": "ListItem",
            position: n + 1,
            name: i.label,
            ...(i.href && { item: appUrl() + i.href }),
          })),
        }}
      />
      <ol className="flex flex-wrap gap-x-2">
        {all.map((i, n) => (
          <li key={n} className="flex gap-2">
            {n > 0 && <span aria-hidden>/</span>}
            {i.href ? (
              <Link href={i.href} className="hover:text-accent">
                {i.label}
              </Link>
            ) : (
              <span aria-current="page">{i.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
