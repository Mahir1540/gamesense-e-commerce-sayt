"use client";

import { useState, type ReactNode } from "react";
import { useForm, type DefaultValues, type FieldValues, type Path, type Resolver } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input } from "@/components/ui/form";
import type { ActionResult } from "@/lib/result";

export interface SimpleField<T> {
  name: Path<T>;
  label: string;
  type?: "text" | "email" | "password" | "tel" | "checkbox";
  autoComplete?: string;
  hint?: string;
}
interface Props<T extends FieldValues> {
  fields: SimpleField<T>[];
  defaults: DefaultValues<T>;
  resolver: Resolver<T, unknown, unknown>;
  submit: string;
  action: (values: unknown) => Promise<ActionResult<unknown> | undefined>;
  success?: string;
  onSuccess?: () => void;
  reset?: boolean;
  children?: ReactNode;
}

/** Giriş, qeydiyyat və hesab formaları üçün ortaq forma: RHF + Zod + server action. */
export function SimpleForm<T extends FieldValues>({
  fields,
  defaults,
  resolver,
  submit,
  action,
  success,
  onSuccess,
  reset,
  children,
}: Props<T>) {
  const [error, setError] = useState<string | null>(null);
  const form = useForm<T, unknown, unknown>({ defaultValues: defaults, resolver });
  const { errors, isSubmitting } = form.formState;
  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={form.handleSubmit(async () => {
        setError(null);
        const res = await action(form.getValues());
        if (!res) return; // yönləndirmə
        if (!res.ok) return setError(res.error);
        if (success) toast.success(success);
        if (reset) form.reset();
        onSuccess?.();
      })}
    >
      {fields.map((f) =>
        f.type === "checkbox" ? (
          <Checkbox key={f.name} label={f.label} {...form.register(f.name)} />
        ) : (
          <Field
            key={f.name}
            label={f.label}
            hint={f.hint}
            error={errors[f.name]?.message as string | undefined}
          >
            <Input type={f.type ?? "text"} autoComplete={f.autoComplete} {...form.register(f.name)} />
          </Field>
        ),
      )}
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <Button type="submit" loading={isSubmitting}>
        {submit}
      </Button>
      {children}
    </form>
  );
}
