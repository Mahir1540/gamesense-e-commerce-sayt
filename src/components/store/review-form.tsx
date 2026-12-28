"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/form";
import { submitReview } from "@/features/shop/actions";
import { reviewSchema } from "@/lib/schemas";
import { cn } from "@/lib/utils";

export function ReviewForm({ productId }: { productId: string }) {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const form = useForm({
    resolver: zodResolver(reviewSchema),
    defaultValues: { productId, rating: 0, body: "" },
  });
  const { errors, isSubmitting } = form.formState;
  const submit = form.handleSubmit(async (v) => {
    const res = await submitReview(v);
    setMessage(
      res.ok
        ? { ok: true, text: "Təşəkkür edirik! Rəyiniz yoxlanıldıqdan sonra dərc olunacaq." }
        : { ok: false, text: res.error },
    );
  });
  if (message?.ok)
    return (
      <p role="status" className="text-success text-sm">
        {message.text}
      </p>
    );
  return (
    <form onSubmit={submit} noValidate className="bg-card grid gap-4 rounded-xl border p-5">
      <Controller
        control={form.control}
        name="rating"
        render={({ field }) => (
          <fieldset>
            <legend className="mb-1 text-sm font-medium">Qiymətiniz</legend>
            <div className="flex">
              {[1, 2, 3, 4, 5].map((n) => (
                <label
                  key={n}
                  className="text-warning has-focus-visible:outline-accent cursor-pointer rounded p-1.5 has-focus-visible:outline-2"
                >
                  <input
                    type="radio"
                    name="rating"
                    className="sr-only"
                    aria-label={`${n} ulduz`}
                    checked={field.value === n}
                    onChange={() => field.onChange(n)}
                  />
                  <Star aria-hidden className={cn("size-7", field.value >= n && "fill-current")} />
                </label>
              ))}
            </div>
            {errors.rating && (
              <p role="alert" className="text-destructive text-xs">
                {errors.rating.message}
              </p>
            )}
          </fieldset>
        )}
      />
      <Field label="Rəyiniz" error={errors.body?.message}>
        <Textarea {...form.register("body")} />
      </Field>
      {message && (
        <p role="alert" className="text-destructive text-sm">
          {message.text}
        </p>
      )}
      <Button type="submit" className="justify-self-start" loading={isSubmitting}>
        Rəyi göndər
      </Button>
    </form>
  );
}
