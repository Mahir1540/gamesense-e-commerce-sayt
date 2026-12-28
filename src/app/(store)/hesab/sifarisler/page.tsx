import Link from "next/link";
import { Package } from "lucide-react";
import { StatusBadge } from "@/components/store/order-view";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/misc";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { requireUser } from "@/server/auth";
import { db } from "@/server/db";

export default async function Page() {
  const user = await requireUser("/hesab/sifarisler");
  const orders = await db.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { items: { select: { name: true, quantity: true } } },
  });
  if (!orders.length)
    return (
      <EmptyState
        icon={<Package />}
        title="Hələ sifariş yoxdur"
        text="Hesabınıza daxil olub verdiyiniz sifarişlər burada görünəcək."
      >
        <Button asChild>
          <Link href="/mehsullar">Məhsullara bax</Link>
        </Button>
      </EmptyState>
    );
  return (
    <section>
      <h2 className="display mb-4 text-xl">Sifarişlər</h2>
      <ul className="grid gap-3">
        {orders.map((o) => (
          <li key={o.id} className="bg-card hover:border-primary relative rounded-xl border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href={`/hesab/sifarisler/${o.number}`}
                className="font-semibold after:absolute after:inset-0"
              >
                {o.number}
              </Link>
              <StatusBadge status={o.status} />
            </div>
            <p className="text-muted-foreground mt-1 truncate text-sm">
              {o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}
            </p>
            <p className="mt-2 flex justify-between text-sm">
              <span className="text-muted-foreground">{formatDate(o.createdAt)}</span>
              <strong>{formatMoney(o.total)}</strong>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
