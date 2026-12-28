import "server-only";
import nodemailer from "nodemailer";
import { formatMoney } from "@/lib/money";
import { ORDER_STATUS, type OrderStatusKey } from "@/lib/labels";
import { appUrl } from "./request";

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c,
  );

/** Email xətası sifarişi dayandırmır: loqa yazılır və false qaytarılır. */
export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  if (!process.env.SMTP_HOST) {
    console.warn(`[email] SMTP qurulmayıb, göndərilmədi: ${subject}`);
    return false;
  }
  try {
    const port = Number(process.env.SMTP_PORT || 587);
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
        : undefined,
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10_000,
    });
    await transport.sendMail({ from: process.env.EMAIL_FROM, to, subject, html: layout(html) });
    return true;
  } catch (error) {
    console.error("[email]", error);
    return false;
  }
}

const layout = (
  body: string,
) => `<!doctype html><html lang="az"><body style="margin:0;background:#eef2f8;font-family:Arial,sans-serif;color:#10141f">
<div style="max-width:560px;margin:0 auto;padding:24px"><div style="background:#060a14;color:#fff;padding:18px 24px;font-size:20px;font-weight:bold;font-style:italic">Game<span style="color:#4d8dff">Sense</span></div>
<div style="background:#fff;padding:24px;line-height:1.55">${body}</div></div></body></html>`;

const button = (href: string, label: string) =>
  `<p><a href="${esc(href)}" style="display:inline-block;background:#0a66ff;color:#fff;padding:12px 20px;text-decoration:none;font-weight:bold">${label}</a></p>`;

interface OrderMail {
  number: string;
  accessToken: string;
  customerName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  deliveryName: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  items: { name: string; variantName: string | null; quantity: number; unitPrice: number }[];
}

export const orderLink = (o: Pick<OrderMail, "number" | "accessToken">) =>
  `${appUrl()}/sifaris/tesdiq/${o.number}?t=${o.accessToken}`;

export async function sendOrderEmails(o: OrderMail) {
  const rows = o.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${esc(i.name)}${i.variantName ? ` (${esc(i.variantName)})` : ""} × ${i.quantity}</td><td align="right">${formatMoney(i.unitPrice * i.quantity)}</td></tr>`,
    )
    .join("");
  const summary = `<table width="100%" style="border-collapse:collapse;font-size:14px">${rows}
<tr><td style="border-top:1px solid #dde3ee;padding-top:8px">Çatdırılma: ${esc(o.deliveryName)}</td><td align="right" style="border-top:1px solid #dde3ee;padding-top:8px">${formatMoney(o.shipping)}</td></tr>
${o.discount ? `<tr><td>Endirim</td><td align="right">−${formatMoney(o.discount)}</td></tr>` : ""}
<tr><td><b>Yekun</b></td><td align="right"><b>${formatMoney(o.total)}</b></td></tr></table>`;
  await Promise.all([
    sendEmail(
      o.email,
      `Sifarişiniz qəbul edildi: ${o.number}`,
      `<p>Salam, ${esc(o.customerName)}!</p><p><b>${o.number}</b> nömrəli sifarişinizi aldıq. Təsdiq üçün sizinlə əlaqə saxlayacağıq.</p>${summary}${button(orderLink(o), "Sifarişə bax")}`,
    ),
    process.env.ORDER_NOTIFY_EMAIL
      ? sendEmail(
          process.env.ORDER_NOTIFY_EMAIL,
          `Yeni sifariş ${o.number}, ${formatMoney(o.total)}`,
          `<p>${esc(o.customerName)}, ${esc(o.phone)}, ${esc(o.city)} ${esc(o.address)}</p>${summary}${button(`${appUrl()}/admin/sifarisler`, "Admin paneldə aç")}`,
        )
      : null,
  ]);
}

export function sendStatusEmail(
  o: Pick<OrderMail, "number" | "accessToken" | "customerName" | "email">,
  status: OrderStatusKey,
) {
  return sendEmail(
    o.email,
    `Sifariş ${o.number}: ${ORDER_STATUS[status]}`,
    `<p>Salam, ${esc(o.customerName)}!</p><p>Sifarişinizin yeni statusu: <b>${ORDER_STATUS[status]}</b>.</p>${button(orderLink(o), "Sifarişə bax")}`,
  );
}

export function sendResetEmail(to: string, token: string) {
  return sendEmail(
    to,
    "Şifrənin yenilənməsi",
    `<p>Şifrənizi yeniləmək üçün düyməyə basın. Link 1 saat etibarlıdır.</p>${button(`${appUrl()}/sifre-yenile?token=${token}`, "Yeni şifrə təyin et")}<p>Bunu siz istəməmisinizsə, məktubu nəzərə almayın.</p>`,
  );
}
