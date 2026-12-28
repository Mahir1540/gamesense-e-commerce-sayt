"use client";

import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, useTransition, type ReactNode } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Checkbox, Input, Select } from "@/components/ui/form";
import type { CatalogFilters } from "@/lib/catalog-params";
import { moneyInput } from "@/lib/money";
import { GENRES, SORTS } from "@/lib/labels";
import type { Facets } from "@/server/catalog";
import { cn } from "@/lib/utils";

interface Props {
  filters: CatalogFilters;
  facets: Facets | null;
  categories: { slug: string; name: string }[];
  /** Səhifənin özündə sabitlənmiş filter (kateqoriya və ya brend) təkrar göstərilmir. */
  hide?: "category" | "brand";
  total: number;
  children: ReactNode;
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <fieldset className="border-b py-4 last:border-0">
    <legend className="float-left mb-2 w-full text-sm font-semibold">{title}</legend>
    <div className="clear-both">{children}</div>
  </fieldset>
);

function CheckList({
  name,
  options,
  selected,
}: {
  name: string;
  options: { value: string; label: string }[];
  selected: string[];
}) {
  return (
    <div className="max-h-60 overflow-y-auto">
      {options.map((o) => (
        <Checkbox
          key={o.value}
          name={name}
          value={o.value}
          defaultChecked={selected.includes(o.value)}
          label={o.label}
        />
      ))}
    </div>
  );
}
const plain = (list: readonly string[]) => list.map((v) => ({ value: v, label: v }));

function Fields({ filters: f, facets, categories, hide }: Omit<Props, "total" | "children">) {
  return (
    <>
      {facets && (
        <Group title="Mövcudluq">
          <Checkbox name="stok" value="1" defaultChecked={f.inStock} label="Stokda olanlar" />
          <Checkbox name="endirim" value="1" defaultChecked={f.onSale} label="Endirimdə olanlar" />
        </Group>
      )}
      {!facets && (
        <Group title="Janr">
          <CheckList name="janr" options={plain(GENRES)} selected={f.genres} />
        </Group>
      )}
      <Group title="Qiymət, ₼">
        <div className="flex gap-2">
          <Input
            name="min"
            inputMode="decimal"
            placeholder="Min"
            aria-label="Minimum qiymət"
            defaultValue={moneyInput(f.min).replace(".00", "")}
          />
          <Input
            name="max"
            inputMode="decimal"
            placeholder="Maks"
            aria-label="Maksimum qiymət"
            defaultValue={moneyInput(f.max).replace(".00", "")}
          />
        </div>
      </Group>
      {facets && hide !== "category" && (
        <Group title="Kateqoriya">
          <CheckList
            name="kateqoriya"
            options={categories.map((c) => ({ value: c.slug, label: c.name }))}
            selected={f.categories}
          />
        </Group>
      )}
      {facets && hide !== "brand" && facets.brands.length > 1 && (
        <Group title="Brend">
          <CheckList
            name="brend"
            options={facets.brands.map((b) => ({ value: b.slug, label: b.name }))}
            selected={f.brands}
          />
        </Group>
      )}
      {facets?.hasConnectivity && (
        <Group title="Bağlantı">
          <CheckList
            name="baglanti"
            options={[
              { value: "simsiz", label: "Simsiz" },
              { value: "kabelli", label: "Kabelli" },
            ]}
            selected={f.connectivity.map((c) => (c === "WIRED" ? "kabelli" : "simsiz"))}
          />
        </Group>
      )}
      {!!facets?.colors.length && (
        <Group title="Rəng">
          <CheckList name="reng" options={plain(facets.colors)} selected={f.colors} />
        </Group>
      )}
      {!!facets?.switches.length && (
        <Group title="Switch tipi">
          <CheckList name="switch" options={plain(facets.switches)} selected={f.switches} />
        </Group>
      )}
      {!!facets?.sensors.length && (
        <Group title="Sensor tipi">
          <CheckList name="sensor" options={plain(facets.sensors)} selected={f.sensors} />
        </Group>
      )}
      {facets?.hasDpi && (
        <Group title="DPI">
          <Select name="dpi" aria-label="Minimum DPI" defaultValue={f.dpi ?? ""}>
            <option value="">Fərqi yoxdur</option>
            {[12000, 25000, 30000, 35000].map((d) => (
              <option key={d} value={d}>
                {d.toLocaleString("en-US").replace(",", " ")} və yuxarı
              </option>
            ))}
          </Select>
        </Group>
      )}
    </>
  );
}

const isText = (t: EventTarget): t is HTMLInputElement => t instanceof HTMLInputElement && t.type === "text";

export function CatalogView({ children, total, ...props }: Props) {
  const { filters: f } = props;
  const router = useRouter();
  const path = usePathname();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const sort = useRef<HTMLSelectElement>(null);

  // Mənbə URL-dir: filterlər paylaşıla bilir və "geri" düyməsi işləyir.
  const apply = (form: HTMLFormElement | null) => {
    const params = new URLSearchParams();
    if (f.q) params.set("q", f.q);
    if (form)
      for (const [k, v] of new FormData(form))
        if (typeof v === "string" && v.trim()) params.append(k, v.trim());
    const s = sort.current?.value;
    if (s && s !== "populyar") params.set("sirala", s);
    start(() => router.push(`${path}${params.size ? `?${params}` : ""}`, { scroll: false }));
  };
  const count =
    f.categories.length +
    f.brands.length +
    f.colors.length +
    f.switches.length +
    f.sensors.length +
    f.genres.length +
    f.connectivity.length +
    Number(f.min != null) +
    Number(f.max != null) +
    Number(f.dpi != null) +
    Number(f.inStock) +
    Number(f.onSale);
  const formKey = JSON.stringify({ ...f, page: 0, sort: 0 });
  const desktop = useRef<HTMLFormElement>(null);
  const clear = (
    <Button
      variant="link"
      size="sm"
      onClick={() => {
        setOpen(false);
        start(() => router.push(path + (f.q ? `?q=${encodeURIComponent(f.q)}` : ""), { scroll: false }));
      }}
    >
      Filterləri sil ({count})
    </Button>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[15.5rem_1fr] lg:gap-8">
      <aside aria-label="Filterlər" className="hidden lg:block">
        <form
          ref={desktop}
          key={formKey}
          onChange={(e) => {
            if (!isText(e.target)) apply(e.currentTarget);
          }}
          onBlur={(e) => {
            if (isText(e.target) && e.target.value !== e.target.defaultValue) apply(e.currentTarget);
          }}
          onSubmit={(e) => {
            e.preventDefault();
            apply(e.currentTarget);
          }}
        >
          <Fields {...props} />
          <button type="submit" className="sr-only">
            Tətbiq et
          </button>
        </form>
      </aside>
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <p className="text-muted-foreground mr-auto w-full text-sm sm:w-auto" role="status">
            {total} məhsul
          </p>
          {count > 0 && clear}
          <Dialog
            side="left"
            title="Filterlər"
            open={open}
            onOpenChange={setOpen}
            trigger={
              <Button variant="outline" className="grow sm:grow-0 lg:hidden">
                <SlidersHorizontal aria-hidden /> Filter{count > 0 && ` (${count})`}
              </Button>
            }
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                apply(e.currentTarget);
                setOpen(false);
              }}
            >
              <Fields {...props} />
              <div className="bg-card sticky bottom-0 pt-3 pb-1">
                <Button type="submit" className="w-full">
                  Nəticələri göstər
                </Button>
              </div>
            </form>
          </Dialog>
          <Select
            ref={sort}
            key={f.sort}
            aria-label="Sıralama"
            defaultValue={f.sort}
            className="w-auto grow sm:grow-0"
            onChange={() => apply(desktop.current)}
          >
            {Object.entries(SORTS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </div>
        <div className={cn("transition-opacity", pending && "opacity-50")} aria-busy={pending}>
          {children}
        </div>
      </div>
    </div>
  );
}
