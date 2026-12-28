import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { PageHead, pageOf, Pager, param, Table, withParams, type Search } from "@/components/admin/ui";
import { StatusBadge } from "@/components/store/order-view";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Badge, EmptyState } from "@/components/ui/misc";
import { ORDER_STATUS, PAYMENT_STATUS, type OrderStatusKey } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { requireAdminPage } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Sifarişlər" };
const SIZE = 30;

export default async function Page({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdminPage();
  const search = await searchParams;
  const q = param(search, "q"),
    status = param(search, "status"),
    page = pageOf(search);
  const digits = q.replace(/\D/g, "").replace(/^0/, "");
  const where: Prisma.OrderWhereInput = {
    ...(status in ORDER_STATUS && { status: status as OrderStatusKey }),
    ...(q && {
      OR: [
        { number: { contains: q, mode: "insensitive" } },
        { customerName: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        ...(digits.length >= 4 ? [{ phone: { contains: digits } }] : []),
      ],
    }),
  };
  const [total, orders] = await Promise.all([
    db.order.count({ where }),
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * SIZE, take: SIZE }),
  ]);
  return (
    <>
      <PageHead title="Sifarişlər" />
      <form className="mb-4 flex flex-wrap gap-2" role="search">
        <Input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Nömrə, ad, telefon, email"
          aria-label="Axtarış"
          className="w-64"
        />
        <Select name="status" defaultValue={status} aria-label="Status" className="w-auto">
          <option value="">Bütün statuslar</option>
          {Object.entries(ORDER_STATUS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </Select>
        <Button type="submit" variant="secondary">
          Göstər
        </Button>
        <span className="text-muted-foreground self-center text-sm">{total} sifariş</span>
      </form>
      {orders.length === 0 ? (
        <EmptyState
          title="Sifariş yoxdur"
          text={q || status ? "Axtarışı və ya filteri dəyişin." : "İlk sifariş gələndə burada görünəcək."}
        />
      ) : (
        <Table head={["Nömrə", "Müştəri", "Telefon", "Məbləğ", "Ödəniş", "Status", "Tarix"]}>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>
                <Link
                  href={`/admin/sifarisler/${o.id}`}
                  className="text-accent font-medium whitespace-nowrap hover:underline"
                >
                  {o.number}
                </Link>
                {o.channel === "WHATSAPP" && <Badge className="ml-2">WhatsApp</Badge>}
              </td>
              <td>{o.customerName}</td>
              <td className="whitespace-nowrap">{o.phone}</td>
              <td className="whitespace-nowrap tabular-nums">{formatMoney(o.total)}</td>
              <td>{PAYMENT_STATUS[o.paymentStatus]}</td>
              <td>
                <StatusBadge status={o.status} />
              </td>
              <td className="text-muted-foreground whitespace-nowrap">{formatDate(o.createdAt, true)}</td>
            </tr>
          ))}
        </Table>
      )}
      <Pager
        page={page}
        pages={Math.ceil(total / SIZE)}
        href={(n) => withParams("/admin/sifarisler", search, { sehife: String(n) })}
      />
    </>
  );
}
