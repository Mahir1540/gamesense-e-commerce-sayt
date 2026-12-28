import type { Metadata } from "next";
import { ReviewButtons } from "@/components/admin/row-buttons";
import { PageHead, Table } from "@/components/admin/ui";
import { Stars } from "@/components/store/stars";
import { Badge, EmptyState } from "@/components/ui/misc";
import { REVIEW_STATUS } from "@/lib/labels";
import { formatDate } from "@/lib/utils";
import { requireAdminPage } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Rəylər" };

export default async function Page() {
  await requireAdminPage();
  const reviews = await db.review.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 200,
    include: { product: { select: { name: true } }, user: { select: { name: true } } },
  });
  return (
    <>
      <PageHead
        title="Rəylər"
        text="Yalnız məhsulu təhvil almış müştərilər yaza bilir. Dərc etmədən saytda görünmür."
      />
      {reviews.length === 0 ? (
        <EmptyState title="Hələ rəy yoxdur" />
      ) : (
        <Table head={["Məhsul", "Müştəri", "Rəy", "Status", ""]}>
          {reviews.map((r) => (
            <tr key={r.id} className="align-top">
              <td className="font-medium">{r.product.name}</td>
              <td>
                {r.user.name}
                <span className="text-muted-foreground block text-xs whitespace-nowrap">
                  {formatDate(r.createdAt)}
                </span>
              </td>
              <td className="max-w-md">
                <Stars value={r.rating} />
                <p className="mt-1 whitespace-pre-line">{r.body}</p>
              </td>
              <td>
                <Badge
                  tone={r.status === "APPROVED" ? "success" : r.status === "PENDING" ? "warning" : "danger"}
                >
                  {REVIEW_STATUS[r.status]}
                </Badge>
              </td>
              <td>
                <ReviewButtons id={r.id} status={r.status} />
              </td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
