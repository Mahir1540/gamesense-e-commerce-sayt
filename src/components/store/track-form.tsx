"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { trackOrder } from "@/features/shop/actions";
import { formatMoney } from "@/lib/money";
import { trackSchema } from "@/lib/schemas";
import { formatDate } from "@/lib/utils";
import { StatusTimeline } from "./order-view";

type Result = Awaited<ReturnType<typeof trackOrder>>;

export function TrackForm() {
  const [result, setResult] = useState<Result | null>(null);
  const form = useForm<z.input<typeof trackSchema>, unknown, z.output<typeof trackSchema>>({
    resolver: zodResolver(trackSchema),
    defaultValues: { number: "", phone: "" },
  });
  const { errors, isSubmitting } = form.formState;
  return (
    <div className="grid gap-8">
      <form
        noValidate
        onSubmit={form.handleSubmit(async (v) => setResult(await trackOrder(v)))}
        className="grid max-w-xl items-start gap-4 sm:grid-cols-2"
      >
        <Field label="Sifariş nömrəsi" error={errors.number?.message}>
          <Input placeholder="GS-12345678" autoComplete="off" {...form.register("number")} />
        </Field>
        <Field label="Telefon" error={errors.phone?.message}>
          <Input type="tel" autoComplete="tel" placeholder="050 123 45 67" {...form.register("phone")} />
        </Field>
        <Button type="submit" loading={isSubmitting} className="sm:justify-self-start">
          Statusa bax
        </Button>
      </form>
      <div aria-live="polite">
        {result && !result.ok && <p className="text-destructive">{result.error}</p>}
        {result?.ok && (
          <section className="bg-card grid gap-6 rounded-xl border p-5">
            <div className="flex flex-wrap justify-between gap-2">
              <h2 className="display text-xl">{result.data.number}</h2>
              <p className="text-muted-foreground text-sm">
                {formatDate(result.data.createdAt)}, {formatMoney(result.data.total)},{" "}
                {result.data.deliveryName}
              </p>
            </div>
            <StatusTimeline status={result.data.status} history={result.data.history} />
          </section>
        )}
      </div>
    </div>
  );
}
