"use client";

import Link from "next/link";
import { useState } from "react";
import { Archive, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { Checkbox, Input, Select } from "@/components/ui/form";
import { Badge } from "@/components/ui/misc";
import { bulkProducts, restoreProduct, setAvailability, setPrice } from "@/features/admin/actions";
import { useAction } from "@/hooks/use-action";
import { LICENSE_STATUS, PRODUCT_STATUS } from "@/lib/labels";
import { Table } from "./ui";

export interface AdminProductRow {
  id: string;
  name: string;
  sku: string;
  group: string;
  price: string;
  stock: number;
  low: boolean;
  variants: number;
  status: keyof typeof PRODUCT_STATUS;
  deleted: boolean;
  game: { licenseStatus: keyof typeof LICENSE_STATUS; isAvailable: boolean } | null;
}

function PriceCell({ row }: { row: AdminProductRow }) {
  const [value, setValue] = useState(row.price);
  const { run, pending } = useAction();
  const save = () => {
    if (value !== row.price)
      run(async () => {
        const r = await setPrice(row.id, value);
        if (!r.ok) setValue(row.price);
        return r;
      }, "Qiymət dəyişdirildi");
  };
  return (
    <Input
      aria-label={`${row.name}: qiyməti dəyiş, ₼`}
      inputMode="decimal"
      className="h-9 w-26 tabular-nums"
      value={value}
      disabled={pending || row.deleted}
      onChange={(e) => setValue(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") setValue(row.price);
      }}
    />
  );
}

const OPS = {
  price_percent: "Qiyməti faizlə dəyiş",
  price_set: "Qiyməti təyin et, ₼",
  stock_set: "Stoku təyin et",
  stock_add: "Stoka əlavə et / çıx",
  status: "Statusu dəyiş",
} as const;
type Op = keyof typeof OPS;
const HINT: Record<Op, string> = {
  price_percent: "məs. -10 və ya 5",
  price_set: "129.90",
  stock_set: "20",
  stock_add: "5 və ya -3",
  status: "",
};

function BulkBar({ ids, onDone }: { ids: string[]; onDone: () => void }) {
  const [op, setOp] = useState<Op>("price_percent");
  const [value, setValue] = useState("");
  const { act, run, pending } = useAction();
  const summary = (d: { updated: number; skipped: number }) =>
    `${d.updated} məhsul yeniləndi${d.skipped ? `, ${d.skipped} ötürüldü (variantlı məhsulun stoku öz səhifəsindən dəyişir)` : ""}`;
  return (
    <form
      className="border-primary bg-card mb-3 flex flex-wrap items-center gap-2 rounded-xl border p-3"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          const r = await bulkProducts({ ids, op, value });
          if (r.ok) {
            setValue("");
            onDone();
          }
          return r;
        }, summary);
      }}
    >
      <strong className="mr-2 text-sm">{ids.length} seçilib</strong>
      <Select
        aria-label="Toplu əməliyyat"
        className="w-auto"
        value={op}
        onChange={(e) => {
          const next = e.target.value as Op;
          setOp(next);
          setValue(next === "status" ? "ACTIVE" : "");
        }}
      >
        {Object.entries(OPS).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </Select>
      {op === "status" ? (
        <Select
          aria-label="Yeni status"
          className="w-auto"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        >
          {Object.entries(PRODUCT_STATUS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </Select>
      ) : (
        <Input
          aria-label="Dəyər"
          className="w-36"
          required
          placeholder={HINT[op]}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      )}
      <Button type="submit" loading={pending}>
        Tətbiq et
      </Button>
      <Confirm
        title={`${ids.length} məhsul silinsin?`}
        description="Saytdan yığışdırılacaq, “Silinmişlər” filterindən bərpa etmək olar."
        confirmLabel="Hamısını sil"
        onConfirm={async () => {
          const r = await act(() => bulkProducts({ ids, op: "delete", value: "" }), "Silindi");
          if (r.ok) onDone();
        }}
        trigger={
          <Button variant="outline">
            <Trash2 aria-hidden /> Sil
          </Button>
        }
      />
    </form>
  );
}

export function ProductTable({
  rows,
  base,
}: {
  rows: AdminProductRow[];
  base: "/admin/mehsullar" | "/admin/oyunlar";
}) {
  const games = base === "/admin/oyunlar";
  const [selected, setSelected] = useState<string[]>([]);
  const { act, run, pending } = useAction();
  const ids = selected.filter((id) => rows.some((r) => r.id === id && !r.deleted));
  const selectable = rows.filter((r) => !r.deleted);
  return (
    <>
      {ids.length > 0 && <BulkBar ids={ids} onDone={() => setSelected([])} />}
      <Table
        head={[
          <input
            key="all"
            type="checkbox"
            className="accent-primary size-4.5"
            aria-label="Hamısını seç"
            checked={ids.length > 0 && ids.length === selectable.length}
            onChange={(e) => setSelected(e.target.checked ? selectable.map((r) => r.id) : [])}
          />,
          "Ad",
          games ? "Lisenziya" : "Brend / kateqoriya",
          "Qiyməti dəyiş, ₼",
          games ? "Mövcudluq" : "Stok",
          "Status",
          <span key="x" className="sr-only">
            Əməliyyat
          </span>,
        ]}
      >
        {rows.map((r) => (
          <tr key={r.id}>
            <td>
              <input
                type="checkbox"
                className="accent-primary size-4.5"
                disabled={r.deleted}
                aria-label={`${r.name}: seç`}
                checked={ids.includes(r.id)}
                onChange={(e) =>
                  setSelected((s) => (e.target.checked ? [...s, r.id] : s.filter((x) => x !== r.id)))
                }
              />
            </td>
            <td className="min-w-52">
              <Link href={`${base}/${r.id}`} className="hover:text-accent font-medium">
                {r.name}
              </Link>
              <span className="text-muted-foreground block text-xs">{r.sku}</span>
            </td>
            <td className="text-muted-foreground">
              {r.game ? (
                <Badge tone={r.game.licenseStatus === "CATALOG_ONLY" ? "warning" : "success"}>
                  {r.game.licenseStatus === "CATALOG_ONLY"
                    ? "Demo / kataloq"
                    : LICENSE_STATUS[r.game.licenseStatus]}
                </Badge>
              ) : (
                r.group
              )}
            </td>
            <td>
              <PriceCell key={r.price} row={r} />
            </td>
            <td>
              {r.game ? (
                <Checkbox
                  label={`Mövcuddur (${r.stock})`}
                  disabled={pending || r.deleted}
                  checked={r.game.isAvailable}
                  onChange={(e) => {
                    const v = e.target.checked;
                    run(() => setAvailability(r.id, v), "Mövcudluq dəyişdirildi");
                  }}
                />
              ) : (
                <span
                  className={
                    r.stock === 0
                      ? "text-destructive font-semibold"
                      : r.low
                        ? "text-warning font-semibold"
                        : ""
                  }
                >
                  {r.stock}
                  {r.variants > 0 && (
                    <span className="text-muted-foreground font-normal"> ({r.variants} variant)</span>
                  )}
                </span>
              )}
            </td>
            <td>
              <Badge tone={r.deleted ? "danger" : r.status === "ACTIVE" ? "success" : "neutral"}>
                {r.deleted ? "Silinib" : PRODUCT_STATUS[r.status]}
              </Badge>
            </td>
            <td>
              <div className="flex justify-end gap-1">
                {r.deleted ? (
                  <Button
                    size="sm"
                    variant="outline"
                    loading={pending}
                    onClick={() => run(() => restoreProduct(r.id), "Qaralama kimi bərpa olundu")}
                  >
                    <RotateCcw aria-hidden /> Bərpa et
                  </Button>
                ) : (
                  <>
                    <Button asChild variant="ghost" size="icon-sm">
                      <Link href={`${base}/${r.id}`} aria-label={`${r.name}: redaktə et`}>
                        <Pencil aria-hidden />
                      </Link>
                    </Button>
                    {r.status !== "ARCHIVED" && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={pending}
                        aria-label={`${r.name}: arxivlə`}
                        onClick={() =>
                          run(
                            () => bulkProducts({ ids: [r.id], op: "status", value: "ARCHIVED" }),
                            "Arxivləndi",
                          )
                        }
                      >
                        <Archive aria-hidden />
                      </Button>
                    )}
                    <Confirm
                      title={`“${r.name}” silinsin?`}
                      description="Saytdan yığışdırılacaq. Sifariş tarixçəsi qalır, məhsulu bərpa etmək olar."
                      confirmLabel="Məhsulu sil"
                      onConfirm={() =>
                        act(() => bulkProducts({ ids: [r.id], op: "delete", value: "" }), "Silindi")
                      }
                      trigger={
                        <Button variant="ghost" size="icon-sm" aria-label={`${r.name}: sil`}>
                          <Trash2 aria-hidden />
                        </Button>
                      }
                    />
                  </>
                )}
              </div>
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
