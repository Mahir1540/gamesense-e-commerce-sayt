import type { Metadata } from "next";
import { SubscriberDelete } from "@/components/admin/row-buttons";
import { PageHead, pageOf, Pager, Table, withParams, type Search } from "@/components/admin/ui";
import { EmptyState } from "@/components/ui/misc";
import { formatDate } from "@/lib/utils";
import { requireAdminPage } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Abunəçilər" };
const SIZE = 100;

export default async function Page({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdminPage();
  const search = await searchParams;
  const page = pageOf(search);
  const [total, rows] = await Promise.all([
    db.newsletterSubscriber.count(),
    db.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" }, skip: (page - 1) * SIZE, take: SIZE }),
  ]);
  return (
    <>
      <PageHead
        title="Abunəçilər"
        text={`${total} ünvan. Məktub göndərmək üçün siyahını email xidmətinizə köçürün.`}
      />
      {rows.length === 0 ? (
        <EmptyState title="Hələ abunəçi yoxdur" />
      ) : (
        <Table head={["Email", "Tarix", ""]}>
          {rows.map((s) => (
            <tr key={s.id}>
              <td>{s.email}</td>
              <td className="text-muted-foreground">{formatDate(s.createdAt)}</td>
              <td className="text-right">
                <SubscriberDelete id={s.id} email={s.email} />
              </td>
            </tr>
          ))}
        </Table>
      )}
      <Pager
        page={page}
        pages={Math.ceil(total / SIZE)}
        href={(n) => withParams("/admin/abuneler", search, { sehife: String(n) })}
      />
    </>
  );
}
