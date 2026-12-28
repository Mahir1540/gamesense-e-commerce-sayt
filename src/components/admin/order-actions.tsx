"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { Field, Input, Select } from "@/components/ui/form";
import { updateOrderStatus, updatePaymentStatus } from "@/features/admin/actions";
import { useAction } from "@/hooks/use-action";
import { ORDER_STATUS, PAYMENT_STATUS, type OrderStatusKey } from "@/lib/labels";

export function OrderActions({
  id,
  next,
  paymentStatus,
}: {
  id: string;
  next: OrderStatusKey[];
  paymentStatus: keyof typeof PAYMENT_STATUS;
}) {
  const [note, setNote] = useState("");
  const { act, run, pending } = useAction();
  const change = async (s: OrderStatusKey) => {
    const r = await updateOrderStatus(id, s, note);
    if (r.ok) setNote("");
    return r;
  };
  const text = (s: OrderStatusKey) => (d: { emailed: boolean }) =>
    `Status: ${ORDER_STATUS[s]}. ${d.emailed ? "Müştəriyə email göndərildi." : "Email göndərilmədi (SMTP qurulmayıb və ya xəta var)."}`;
  return (
    <div className="grid gap-5">
      {next.length > 0 ? (
        <div className="grid gap-3">
          <Field label="Daxili qeyd (istəyə bağlı)">
            <Input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} />
          </Field>
          <div className="flex flex-wrap gap-2">
            {next
              .filter((s) => s !== "CANCELLED")
              .map((s, i) => (
                <Button
                  key={s}
                  variant={i === 0 ? "default" : "outline"}
                  disabled={pending}
                  onClick={() => run(() => change(s), text(s))}
                >
                  {ORDER_STATUS[s]}
                </Button>
              ))}
            {next.includes("CANCELLED") && (
              <Confirm
                title="Sifariş ləğv edilsin?"
                description="Stok və kupon geri qaytarılacaq. Bu addımı geri almaq olmur."
                confirmLabel="Sifarişi ləğv et"
                onConfirm={() => act(() => change("CANCELLED"), text("CANCELLED"))}
                trigger={
                  <Button variant="outline" disabled={pending}>
                    Ləğv et
                  </Button>
                }
              />
            )}
          </div>
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">Bu sifariş yekunlaşıb, status dəyişmir.</p>
      )}
      <Field label="Ödəniş statusu">
        <Select
          value={paymentStatus}
          disabled={pending}
          onChange={(e) => {
            const v = e.target.value;
            run(() => updatePaymentStatus(id, v), "Ödəniş statusu dəyişdirildi");
          }}
        >
          {Object.entries(PAYMENT_STATUS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </Select>
      </Field>
    </div>
  );
}
