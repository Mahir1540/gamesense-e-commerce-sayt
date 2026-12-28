import type { Metadata } from "next";
import { CsvImport } from "@/components/admin/csv-import";
import { PageHead, Panel } from "@/components/admin/ui";
import { requireAdminPage } from "@/server/auth";
import { CSV_COLUMNS } from "@/server/products";

export const metadata: Metadata = { title: "CSV import" };

export default async function Page() {
  await requireAdminPage();
  return (
    <>
      <PageHead
        title="CSV import"
        text="Ən asan yol: əvvəlcə “CSV yüklə” ilə mövcud faylı alın, dəyişin və geri yükləyin."
      />
      <div className="grid max-w-3xl gap-5">
        <Panel>
          <CsvImport />
        </Panel>
        <Panel title="Qaydalar">
          <ul className="text-muted-foreground grid list-disc gap-1.5 pl-5 text-sm">
            <li>Məhsul SKU ilə tanınır: varsa yenilənir, yoxdursa yaradılır.</li>
            <li>Bir sətir belə səhvdirsə, heç nə dəyişmir və səhvlər göstərilir.</li>
            <li>
              Lazım olmayan sütunu silə bilərsiniz, mövcud dəyər qalır. Məsələn, qiymət yeniləmək üçün{" "}
              <code>sku,price</code> bəsdir.
            </li>
            <li>
              Rəng, şəkil və xüsusiyyətləri <code>|</code> ilə ayırın:{" "}
              <code>Çəki: 63 q|Forma: Simmetrik</code>
            </li>
            <li>Variantlar CSV-də dəyişmir, onları məhsulun səhifəsindən redaktə edin.</li>
          </ul>
          <p className="text-muted-foreground mt-4 text-xs break-words">Sütunlar: {CSV_COLUMNS.join(", ")}</p>
        </Panel>
      </div>
    </>
  );
}
