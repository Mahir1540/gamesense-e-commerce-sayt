"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { submitOrder } from "@/features/shop/actions";
import { useQuote } from "@/hooks/use-quote";
import { errorText } from "@/lib/fetcher";
import { formatMoney } from "@/lib/money";
import { checkoutSchema } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { useCart } from "@/stores/cart";
import { EmptyCart } from "./cart-view";
import { Totals } from "./totals";
import { WhatsAppIcon } from "./whatsapp-icon";

type Form = z.input<typeof checkoutSchema>;
export interface CheckoutDefaults {
  customerName: string;
  phone: string;
  email: string;
  addresses: { id: string; label: string; city: string; line: string }[];
}

const option =
  "flex cursor-pointer items-start gap-3 rounded-lg border border-input p-3.5 hover:border-accent has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:outline-2 has-focus-visible:outline-accent";
const Step = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <fieldset className="bg-card rounded-xl border p-5">
    <legend className="display float-left mb-4 w-full text-xl">{title}</legend>
    <div className="clear-both grid gap-4">{children}</div>
  </fieldset>
);

export function CheckoutForm({ defaults, whatsapp }: { defaults: CheckoutDefaults; whatsapp: boolean }) {
  const router = useRouter();
  const [key] = useState(() => crypto.randomUUID());
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const clear = useCart((s) => s.clear);
  const first = defaults.addresses[0];
  const form = useForm<Form, unknown, z.output<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: defaults.customerName,
      phone: defaults.phone,
      email: defaults.email,
      city: first?.city ?? "Bakı",
      address: first?.line ?? "",
      note: "",
      deliveryCode: "",
      paymentMethod: "",
    },
  });
  const {
    register,
    formState: { errors, isSubmitting },
  } = form;
  const [selectedDelivery, selectedPayment] = useWatch({
    control: form.control,
    name: ["deliveryCode", "paymentMethod"],
  });
  const q = useQuote(selectedDelivery || undefined);

  if (done)
    return (
      <p role="status" className="text-muted-foreground py-20 text-center">
        Sifariş göndərildi, yönləndirilirsiniz…
      </p>
    );
  if (q.empty) return <EmptyCart />;
  if (q.isError && !q.data)
    return (
      <EmptyState title="Səbət yüklənmədi" text={errorText(q.error)}>
        <Button onClick={() => void q.refetch()}>Yenidən cəhd et</Button>
      </EmptyState>
    );
  if (!q.data)
    return (
      <div role="status" aria-label="Yüklənir" className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <Skeleton className="h-96" />
        <Skeleton className="h-72" />
      </div>
    );

  const data = q.data;
  const delivery =
    data.deliveryMethods.find((m) => m.code === (selectedDelivery || data.deliveryCode)) ??
    data.deliveryMethods[0];
  const payment = data.payments.find((p) => p.code === selectedPayment) ?? data.payments[0];
  const blocked = data.lines.some((l) => l.problem) || data.lines.length === 0;

  const submit = (channel: "WEB" | "WHATSAPP") => {
    setError(null);
    // Seçim edilməyibsə, ekranda görünən standart üsul göndərilir.
    form.setValue("deliveryCode", delivery?.code ?? "");
    form.setValue("paymentMethod", payment?.code ?? "");
    return form.handleSubmit(async (v) => {
      if (delivery?.needsAddress && (!v.city || v.address.length < 5)) {
        form.setError(
          !v.city ? "city" : "address",
          { message: "Çatdırılma üçün ünvanı tam yazın" },
          { shouldFocus: true },
        );
        return;
      }
      const res = await submitOrder({
        ...v,
        lines: q.lines,
        couponCode: data.coupon?.error ? undefined : q.coupon || undefined,
        channel,
        idempotencyKey: key,
        expectedTotal: data.totals.total,
      });
      if (!res.ok) {
        setError(res.error);
        void q.refetch();
        return;
      }
      setDone(true);
      clear();
      if (res.data.paymentUrl) window.location.assign(res.data.paymentUrl);
      else router.replace(res.data.url);
    })();
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void submit("WEB");
      }}
      className="grid items-start gap-6 lg:grid-cols-[1fr_22rem] lg:gap-8"
    >
      <div className="grid gap-5">
        <Step title="Əlaqə məlumatları">
          <Field label="Ad və soyad" error={errors.customerName?.message}>
            <Input autoComplete="name" {...register("customerName")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Telefon" error={errors.phone?.message}>
              <Input type="tel" autoComplete="tel" placeholder="050 123 45 67" {...register("phone")} />
            </Field>
            <Field label="Email" error={errors.email?.message}>
              <Input type="email" autoComplete="email" {...register("email")} />
            </Field>
          </div>
        </Step>
        <Step title="Çatdırılma">
          <div className="grid gap-2.5" role="radiogroup" aria-label="Çatdırılma üsulu">
            {data.deliveryMethods.map((m) => (
              <label key={m.code} className={option}>
                <input
                  type="radio"
                  name="delivery"
                  className="accent-primary mt-0.5 size-4.5"
                  checked={m.code === delivery?.code}
                  onChange={() => form.setValue("deliveryCode", m.code)}
                />
                <span className="grow text-sm">
                  <span className="block font-semibold">{m.name}</span>
                  <span className="text-muted-foreground">
                    {m.eta}
                    {m.freeFrom ? `. ${formatMoney(m.freeFrom)}-dan yuxarı pulsuz` : ""}
                  </span>
                </span>
                <span className="text-sm font-semibold">{m.price ? formatMoney(m.price) : "Pulsuz"}</span>
              </label>
            ))}
          </div>
          {delivery?.needsAddress && (
            <>
              {defaults.addresses.length > 1 && (
                <Field label="Saxlanılmış ünvan">
                  <Select
                    onChange={(e) => {
                      const a = defaults.addresses.find((x) => x.id === e.target.value);
                      if (a) {
                        form.setValue("city", a.city);
                        form.setValue("address", a.line);
                      }
                    }}
                  >
                    {defaults.addresses.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label}: {a.line}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
              <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
                <Field label="Şəhər və ya rayon" error={errors.city?.message}>
                  <Input autoComplete="address-level2" {...register("city")} />
                </Field>
                <Field label="Ünvan" error={errors.address?.message}>
                  <Input
                    autoComplete="street-address"
                    placeholder="Küçə, bina, mənzil"
                    {...register("address")}
                  />
                </Field>
              </div>
            </>
          )}
          <Field label="Qeyd (istəyə bağlı)" error={errors.note?.message}>
            <Textarea className="min-h-18" {...register("note")} />
          </Field>
        </Step>
        <Step title="Ödəniş">
          <div className="grid gap-2.5" role="radiogroup" aria-label="Ödəniş üsulu">
            {data.payments.map((p) => (
              <label key={p.code} className={option}>
                <input
                  type="radio"
                  name="payment"
                  className="accent-primary mt-0.5 size-4.5"
                  checked={p.code === payment?.code}
                  onChange={() => form.setValue("paymentMethod", p.code)}
                />
                <span className="text-sm">
                  <span className="block font-semibold">{p.label}</span>
                  <span className="text-muted-foreground">{p.description}</span>
                </span>
              </label>
            ))}
          </div>
        </Step>
      </div>
      <aside
        aria-label="Sifariş xülasəsi"
        className="bg-card grid gap-5 rounded-xl border p-5 lg:sticky lg:top-40"
      >
        <h2 className="display text-xl">Sifarişiniz</h2>
        <ul className="grid gap-2 text-sm">
          {data.lines.map((l) => (
            <li key={l.key}>
              <div className="flex justify-between gap-4">
                <span>
                  {l.name}
                  {l.variantName && `, ${l.variantName}`}{" "}
                  <span className="text-muted-foreground">× {l.quantity}</span>
                </span>
                <span className="whitespace-nowrap tabular-nums">
                  {formatMoney(l.unitPrice * l.quantity)}
                </span>
              </div>
              {l.problem && (
                <p role="alert" className="text-destructive">
                  {l.problem}
                </p>
              )}
            </li>
          ))}
        </ul>
        <div className={cn(q.isFetching && "opacity-50")} aria-busy={q.isFetching}>
          <Totals t={data.totals} coupon={data.coupon?.error ? null : data.coupon?.code} />
        </div>
        {data.coupon?.error && (
          <p className="text-warning text-sm">
            {data.coupon.code}: {data.coupon.error}
          </p>
        )}
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
        {blocked ? (
          <Button asChild variant="outline">
            <Link href="/sebet">Səbəti düzəlt</Link>
          </Button>
        ) : (
          <div className="grid gap-2.5">
            <Button type="submit" size="lg" loading={isSubmitting} disabled={q.isPlaceholderData}>
              Sifarişi təsdiqlə
            </Button>
            {whatsapp && (
              <Button
                variant="whatsapp"
                disabled={isSubmitting || q.isPlaceholderData}
                onClick={() => void submit("WHATSAPP")}
              >
                <WhatsAppIcon /> WhatsApp ilə sifariş et
              </Button>
            )}
          </div>
        )}
        <p className="text-muted-foreground text-xs">
          Sifariş verməklə{" "}
          <Link href="/melumat/istifade-sertleri" className="underline">
            istifadə şərtlərini
          </Link>{" "}
          qəbul edirsiniz.
        </p>
      </aside>
    </form>
  );
}
