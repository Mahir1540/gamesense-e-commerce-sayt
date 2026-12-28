import { AddressActions, AddressForm } from "@/components/store/account-forms";
import { Badge } from "@/components/ui/misc";
import { requireUser } from "@/server/auth";
import { db } from "@/server/db";

export default async function Page() {
  const user = await requireUser("/hesab/unvanlar");
  const addresses = await db.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
  return (
    <div className="grid gap-10 xl:grid-cols-2">
      <section>
        <h2 className="display mb-4 text-xl">Ünvanlar</h2>
        {addresses.length === 0 && (
          <p className="text-muted-foreground">Ünvan əlavə etsəniz, sifariş zamanı avtomatik doldurulacaq.</p>
        )}
        <ul className="grid gap-3">
          {addresses.map((a) => (
            <li
              key={a.id}
              className="bg-card flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
            >
              <div>
                <p className="flex items-center gap-2 font-semibold">
                  {a.label}
                  {a.isDefault && <Badge tone="primary">Əsas</Badge>}
                </p>
                <p className="text-muted-foreground text-sm">
                  {a.city}, {a.line}
                </p>
              </div>
              <AddressActions id={a.id} isDefault={a.isDefault} />
            </li>
          ))}
        </ul>
      </section>
      <section className="max-w-md">
        <h2 className="display mb-4 text-xl">Yeni ünvan</h2>
        <AddressForm />
      </section>
    </div>
  );
}
