"use client";

import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { GitCompareArrows, Heart, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/misc";
import { useHydrated } from "@/hooks/use-hydrated";
import { api, errorText } from "@/lib/fetcher";
import type { ProductCard as Card } from "@/lib/types";
import { useCompare, useLists, useWishlist } from "@/stores/lists";
import { Price } from "./price";
import { ProductGrid, ProductGridSkeleton, StockNote } from "./product-card";
import { ProductImage } from "./product-image";

interface Data {
  items: Card[];
  specs: Record<string, Record<string, string>>;
}

function useProducts(ids: string[]) {
  const hydrated = useHydrated();
  const query = useQuery({
    queryKey: ["products", ids],
    enabled: ids.length > 0,
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) => api<Data>(`/api/products?ids=${ids.join(",")}`, { signal }),
  });
  const items = query.data?.items.filter((p) => ids.includes(p.id)) ?? [];
  const failed = query.isError && !query.data;
  return {
    ...query,
    items,
    failed,
    loading: !hydrated || (ids.length > 0 && !query.data && !failed),
    empty:
      hydrated && (ids.length === 0 || (query.isSuccess && !query.isPlaceholderData && items.length === 0)),
  };
}

const Failed = ({ error, retry }: { error: unknown; retry: () => void }) => (
  <EmptyState title="Siyahı yüklənmədi" text={errorText(error)}>
    <Button onClick={retry}>Yenidən cəhd et</Button>
  </EmptyState>
);
const Browse = () => (
  <Button asChild>
    <Link href="/mehsullar">Məhsullara bax</Link>
  </Button>
);

export function WishlistView() {
  const q = useProducts(useWishlist());
  if (q.empty)
    return (
      <EmptyState
        icon={<Heart />}
        title="Seçilmiş məhsul yoxdur"
        text="Məhsuldakı ürək işarəsinə basın, siyahı burada saxlanılacaq."
      >
        <Browse />
      </EmptyState>
    );
  if (q.failed) return <Failed error={q.error} retry={() => void q.refetch()} />;
  if (q.loading) return <ProductGridSkeleton count={4} />;
  return <ProductGrid products={q.items} />;
}

export function CompareView() {
  const q = useProducts(useCompare());
  const { toggleCompare, clearCompare } = useLists();
  if (q.empty)
    return (
      <EmptyState
        icon={<GitCompareArrows />}
        title="Müqayisə üçün məhsul seçilməyib"
        text="Ən çox 4 məhsulu yan-yana qoyub göstəricilərini müqayisə edə bilərsiniz."
      >
        <Browse />
      </EmptyState>
    );
  if (q.failed) return <Failed error={q.error} retry={() => void q.refetch()} />;
  if (q.loading || !q.data) return <ProductGridSkeleton count={3} />;
  const specs = q.data.specs;
  const labels = [...new Set(q.items.flatMap((p) => Object.keys(specs[p.id] ?? {})))];
  return (
    <>
      <Button variant="outline" size="sm" className="mb-4" onClick={clearCompare}>
        Siyahını təmizlə
      </Button>
      <div
        className="bg-card overflow-x-auto rounded-xl border"
        tabIndex={0}
        role="region"
        aria-label="Müqayisə cədvəli"
      >
        <table className="w-full min-w-max text-left text-sm">
          <thead>
            <tr>
              <th className="bg-card text-muted-foreground sticky left-0 z-10 w-32 p-4 align-bottom font-normal">
                Göstərici
              </th>
              {q.items.map((p) => (
                <th key={p.id} scope="col" className="w-56 border-l p-4 align-top font-normal">
                  <div className="relative">
                    <ProductImage
                      src={p.image}
                      alt=""
                      art={p.art}
                      sizes="220px"
                      className="mb-3 aspect-4/3 rounded-lg"
                    />
                    <Button
                      variant="secondary"
                      size="icon-sm"
                      className="absolute top-1 right-1"
                      aria-label={`${p.name}: müqayisədən sil`}
                      onClick={() => toggleCompare(p.id)}
                    >
                      <X aria-hidden />
                    </Button>
                  </div>
                  <Link href={p.href} className="hover:text-accent font-semibold">
                    {p.name}
                  </Link>
                  <Price price={p.price} oldPrice={p.oldPrice} className="mt-2" />
                  <p className="mt-1 text-xs">
                    <StockNote p={p} />
                  </p>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {labels.map((label) => {
              const values = q.items.map((p) => specs[p.id]?.[label] ?? "—");
              const differs = new Set(values).size > 1;
              return (
                <tr key={label} className="border-t">
                  <th
                    scope="row"
                    className="bg-card text-muted-foreground sticky left-0 z-10 p-4 font-normal"
                  >
                    {label}
                  </th>
                  {values.map((v, i) => (
                    <td key={i} className={`max-w-56 border-l p-4 ${differs ? "font-semibold" : ""}`}>
                      {v}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
