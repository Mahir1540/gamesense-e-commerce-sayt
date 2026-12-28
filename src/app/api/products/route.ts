import { CONNECTIVITY } from "@/lib/labels";
import { api } from "@/server/api";
import { cardsByIds, visible } from "@/server/catalog";
import { db } from "@/server/db";
import { parseSpecs } from "@/lib/specs";

/** Seçilmişlər və müqayisə səhifələri üçün kartlar + texniki göstəricilər. */
export const GET = api(async (req) => {
  const ids = (new URL(req.url).searchParams.get("ids") ?? "").split(",").filter(Boolean).slice(0, 100);
  const [items, rows] = await Promise.all([
    cardsByIds(ids),
    db.product.findMany({
      where: { ...visible, id: { in: ids } },
      select: {
        id: true,
        specs: true,
        switchType: true,
        sensorType: true,
        dpi: true,
        connectivity: true,
        colors: true,
        warrantyMonths: true,
      },
    }),
  ]);
  const specs = Object.fromEntries(
    rows.map((r) => {
      const entries: [string, string | null][] = [
        ["Sensor", r.sensorType],
        ["DPI", r.dpi ? String(r.dpi) : null],
        ["Switch", r.switchType],
        ["Bağlantı", r.connectivity && CONNECTIVITY[r.connectivity]],
        ["Rənglər", r.colors.join(", ")],
        ["Zəmanət", r.warrantyMonths ? `${r.warrantyMonths} ay` : null],
        ...parseSpecs(r.specs).map((s): [string, string] => [s.label, s.value]),
      ];
      return [r.id, Object.fromEntries(entries.filter((e): e is [string, string] => Boolean(e[1])))];
    }),
  );
  return { items, specs };
});
