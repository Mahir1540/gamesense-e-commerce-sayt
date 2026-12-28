"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { subscribe } from "@/features/shop/actions";
import { newsletterSchema } from "@/lib/schemas";

export function NewsletterForm() {
  const form = useForm({ resolver: zodResolver(newsletterSchema), defaultValues: { email: "" } });
  const submit = form.handleSubmit(async (values) => {
    const res = await subscribe(values);
    if (res.ok) {
      toast.success("Abunə oldunuz");
      form.reset();
    } else toast.error(res.error);
  });
  return (
    <form onSubmit={submit} noValidate className="grid gap-2">
      <Field label="Email ünvanı" error={form.formState.errors.email?.message}>
        <Input type="email" autoComplete="email" {...form.register("email")} />
      </Field>
      <Button type="submit" variant="outline" loading={form.formState.isSubmitting}>
        Abunə ol
      </Button>
    </form>
  );
}
