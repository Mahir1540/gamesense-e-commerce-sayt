import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderSummary, StatusTimeline } from "@/components/store/order-view";
import { PayButton } from "@/components/store/pay-button";
import { WhatsAppIcon } from "@/components/store/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { PAYMENT_STATUS } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import { whatsappUrl } from "@/lib/phone";
import { db } from "@/server/db";
import { getProvider, paymentLabel } from "@/server/payments";
import { getSettings } from "@/server/settings";

// Linkdəki token kənar saytlara referer ilə ötürülməsin.
export const metadata: Metadata = { title: "Sifariş", robots: { index: false }, referrer: "no-referrer" };

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ t?: string | string[] }>;
}) {
  const [{ number }, { t }] = await Promise.all([params, searchParams]);
  if (typeof t !== "string" || !t) notFound();
  const [order, settings] = await Promise.all([
    db.order.findFirst({
      where: { number, accessToken: t },
      include: { items: true, history: { orderBy: { createdAt: "asc" } } },
    }),
    getSettings(),
  ]);
  if (!order) notFound();
  const online = Boolean(getProvider(order.paymentMethod)?.verifyWebhook);
  const text = [
    `Salam! Sifariş: ${order.number}`,
    ...order.items.map((i) => `• ${i.name}${i.variantName ? ` (${i.variantName})` : ""} × ${i.quantity}`),
    `Yekun: ${formatMoney(order.total)}`,
    `${order.customerName}, ${order.phone}`,
    `${order.deliveryName}${order.address ? `: ${order.city}, ${order.address}` : ""}`,
  ].join("\n");
  const viaWhatsApp = order.channel === "WHATSAPP" && order.status === "NEW" && settings.whatsapp;
  return (
    <div className="shell max-w-4xl py-10">
      <h1 className="display text-3xl sm:text-4xl">
        {order.status === "NEW" ? "Sifarişiniz qəbul edildi" : "Sifarişiniz"}
      </h1>
      <p className="text-muted-foreground mt-3">
        Sifariş nömrəsi:{" "}
        <strong className="text-foreground" data-testid="order-number">
          {order.number}
        </strong>
        .{" "}
        {order.status === "NEW" &&
          !viaWhatsApp &&
          `Təsdiq üçün ${order.phone} nömrəsi ilə əlaqə saxlayacağıq.`}
      </p>
      {viaWhatsApp && (
        <div className="mt-6 flex flex-col items-start gap-4 rounded-xl border border-[#1b7a46] bg-[#0a2417] p-5 sm:flex-row sm:items-center sm:justify-between">
          <p>Son addım: sifariş mətnini WhatsApp-da bizə göndərin.</p>
          <Button asChild variant="whatsapp" size="lg">
            <a href={whatsappUrl(settings.whatsapp, text)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon /> WhatsApp-da göndər
            </a>
          </Button>
        </div>
      )}
      <section aria-label="Sifariş statusu" className="bg-card mt-8 rounded-xl border p-5">
        <StatusTimeline status={order.status} history={order.history} />
      </section>
      <div className="mt-5 grid items-start gap-5 md:grid-cols-[1.4fr_1fr]">
        <section aria-label="Məhsullar" className="bg-card rounded-xl border p-5">
          <OrderSummary order={order} />
        </section>
        <section
          aria-label="Çatdırılma və ödəniş"
          className="bg-card grid gap-4 rounded-xl border p-5 text-sm"
        >
          <div>
            <h2 className="font-semibold">Çatdırılma</h2>
            <p className="text-muted-foreground mt-1">
              {order.deliveryName}
              <br />
              {order.address ? `${order.city}, ${order.address}` : null}
            </p>
          </div>
          <div>
            <h2 className="font-semibold">Ödəniş</h2>
            <p className="text-muted-foreground mt-1">
              {paymentLabel(order.paymentMethod)}. Status: {PAYMENT_STATUS[order.paymentStatus]}
            </p>
          </div>
          {online && order.paymentStatus !== "PAID" && order.status !== "CANCELLED" && (
            <PayButton number={order.number} token={t} />
          )}
        </section>
      </div>
      <Button asChild variant="outline" className="mt-8">
        <Link href="/mehsullar">Alış-verişə davam et</Link>
      </Button>
    </div>
  );
}
