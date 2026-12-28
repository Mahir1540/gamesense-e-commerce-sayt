import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrderActions } from "@/components/admin/order-actions";
import { PageHead, Panel } from "@/components/admin/ui";
import { OrderSummary, StatusBadge } from "@/components/store/order-view";
import { WhatsAppIcon } from "@/components/store/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { ORDER_STATUS } from "@/lib/labels";
import { whatsappUrl } from "@/lib/phone";
import { formatDate } from "@/lib/utils";
import { requireAdminPage } from "@/server/auth";
import { db } from "@/server/db";
import { nextStatuses } from "@/server/orders";
import { paymentLabel } from "@/server/payments";

export const metadata: Metadata = { title: "Sifariş" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const o = await db.order.findUnique({
    where: { id: (await params).id },
    include: { items: true, history: { orderBy: { createdAt: "desc" } } },
  });
  if (!o) notFound();
  const rows = [
    ["Ad", o.customerName],
    ["Telefon", o.phone],
    ["Email", o.email],
    ["Çatdırılma", o.deliveryName],
    ["Ünvan", [o.city, o.address].filter(Boolean).join(", ")],
    ["Ödəniş", paymentLabel(o.paymentMethod)],
    ["Qeyd", o.note],
  ].filter(([, v]) => v);
  return (
    <>
      <PageHead
        title={o.number}
        text={`${formatDate(o.createdAt, true)}${o.channel === "WHATSAPP" ? ", WhatsApp sifarişi" : ""}`}
      >
        <StatusBadge status={o.status} />
      </PageHead>
      <div className="grid items-start gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="grid gap-5">
          <Panel title="Məhsullar">
            <OrderSummary order={o} />
          </Panel>
          <Panel title="Müştəri">
            <dl className="divide-y text-sm">
              {rows.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7rem_1fr] py-2.5">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="break-words whitespace-pre-line">{v}</dd>
                </div>
              ))}
            </dl>
            <Button asChild variant="whatsapp" size="sm" className="mt-4">
              <a
                href={whatsappUrl(
                  o.phone,
                  `Salam, ${o.customerName}! GameSense, ${o.number} nömrəli sifarişinizlə bağlı yazırıq.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon /> Müştəriyə yaz
              </a>
            </Button>
          </Panel>
        </div>
        <div className="grid gap-5">
          <Panel title="Statusu dəyiş">
            <OrderActions
              key={`${o.status}-${o.paymentStatus}`}
              id={o.id}
              next={nextStatuses(o.status)}
              paymentStatus={o.paymentStatus}
            />
          </Panel>
          <Panel title="Tarixçə">
            <ol className="divide-y text-sm">
              {o.history.map((h) => (
                <li key={h.id} className="py-2.5">
                  <div className="flex justify-between gap-3">
                    <span>{ORDER_STATUS[h.status]}</span>
                    <time className="text-muted-foreground">{formatDate(h.createdAt, true)}</time>
                  </div>
                  {h.note && <p className="text-muted-foreground">{h.note}</p>}
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}
