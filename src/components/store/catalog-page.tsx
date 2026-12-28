import { Suspense } from "react";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/misc";
import { parseCatalogParams, type CatalogFilters, type RawParams } from "@/lib/catalog-params";
import { cn } from "@/lib/utils";
import { getFacets, getNav, searchProducts } from "@/server/catalog";
import { Breadcrumbs } from "./breadcrumbs";
import { CatalogView } from "./filters";
import { ProductCard, ProductGridSkeleton } from "./product-card";

interface Props {
  title: string;
  description?: string;
  path: string;
  params: RawParams;
  kind?: "ACCESSORY" | "GAME";
  fixed?: Partial<CatalogFilters>;
  hide?: "category" | "brand";
}

function pageHref(path: string, raw: RawParams, page: number) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(raw))
    for (const x of Array.isArray(v) ? v : v ? [v] : []) if (k !== "sehife") q.append(k, x);
  if (page > 1) q.set("sehife", String(page));
  return `${path}${q.size ? `?${q}` : ""}`;
}

/** Başlıq dərhal, nəticələr hazır olanda göstərilir (skeleton). loading.tsx 404 statusunu pozduğu üçün istifadə olunmur. */
export function CatalogPage({ title, description, ...rest }: Props) {
  return (
    <div className="shell py-6 lg:py-8">
      <Breadcrumbs items={[{ label: title }]} />
      <h1 className="display mt-3 text-3xl sm:text-4xl">{title}</h1>
      {description && <p className="text-muted-foreground mt-2 max-w-2xl">{description}</p>}
      <div className="mt-6">
        <Suspense fallback={<ProductGridSkeleton />}>
          <Results {...rest} />
        </Suspense>
      </div>
    </div>
  );
}

async function Results({ path, params, kind, fixed, hide }: Omit<Props, "title" | "description">) {
  const user = parseCatalogParams(params);
  const filters = { ...user, ...fixed };
  const game = kind === "GAME";
  const [result, facets, nav] = await Promise.all([
    searchProducts(filters, kind),
    game ? null : getFacets(filters.categories),
    getNav(),
  ]);
  // Sabit filter istifadəçinin seçimi sayılmır.
  const shown = {
    ...user,
    ...(hide === "category" && { categories: [] }),
    ...(hide === "brand" && { brands: [] }),
  };
  const pages = Array.from({ length: result.pages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === result.pages || Math.abs(n - filters.page) <= 1,
  );
  return (
    <CatalogView filters={shown} facets={facets} categories={nav.categories} hide={hide} total={result.total}>
      {result.items.length ? (
        <div
          className={cn(
            "grid gap-3 sm:gap-4",
            game ? "sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-2 xl:grid-cols-3",
          )}
        >
          {result.items.map((p, i) => (
            <ProductCard key={p.id} p={p} priority={i < 3} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<SearchX />}
          title="Uyğun məhsul tapılmadı"
          text="Filterlərdən birini silin və ya başqa açar söz yoxlayın."
        >
          <Button asChild variant="outline">
            <Link href={path}>Hamısını göstər</Link>
          </Button>
        </EmptyState>
      )}
      {result.pages > 1 && (
        <nav aria-label="Səhifələr" className="mt-8 flex flex-wrap justify-center gap-2">
          {pages.map((n, i) => (
            <span key={n} className="flex gap-2">
              {i > 0 && n - pages[i - 1]! > 1 && <span className="grid w-6 place-items-center">…</span>}
              <Link
                href={pageHref(path, params, n)}
                aria-current={n === filters.page ? "page" : undefined}
                aria-label={`Səhifə ${n}`}
                className={buttonVariants({
                  variant: n === filters.page ? "default" : "secondary",
                  size: "icon",
                })}
              >
                {n}
              </Link>
            </span>
          ))}
        </nav>
      )}
    </CatalogView>
  );
}
