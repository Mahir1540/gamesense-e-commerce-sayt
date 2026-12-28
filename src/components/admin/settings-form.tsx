"use client";

import { useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/form";
import { saveSettings } from "@/features/admin/actions";
import { useAction } from "@/hooks/use-action";
import { settingsFormSchema, type SettingsForm as Form, type SiteSettings } from "@/lib/schemas";
import { firstError, SaveBar } from "./editor-parts";
import { SingleImage } from "./image-input";
import { Panel } from "./ui";

const CONTACT = [
  ["phone", "Telefon", "+994 50 123 45 67"],
  ["whatsapp", "WhatsApp nömrəsi", "+994501234567"],
  ["email", "Email", ""],
  ["address", "Ünvan", ""],
  ["workingHours", "İş saatları", ""],
] as const;
const SOCIAL = [
  ["instagram", "Instagram"],
  ["facebook", "Facebook"],
  ["tiktok", "TikTok"],
  ["youtube", "YouTube"],
] as const;

export function SettingsForm({ defaults }: { defaults: Form }) {
  const { act } = useAction();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<Form, unknown, SiteSettings>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: defaults,
  });
  const {
    register,
    control,
    formState: { errors, isSubmitting },
  } = form;
  const methods = useFieldArray({ control, name: "deliveryMethods" });
  const faqs = useFieldArray({ control, name: "faqs" });
  const submit = form.handleSubmit(
    async () => {
      const res = await act(() => saveSettings(form.getValues()), "Parametrlər yadda saxlanıldı");
      setError(res.ok ? null : res.error);
    },
    (e) => setError(firstError(e) ?? "Formanı yoxlayın"),
  );
  return (
    <form noValidate onSubmit={submit}>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Panel title="Loqo">
          <Controller
            control={control}
            name="logoUrl"
            render={({ field }) => <SingleImage value={field.value} onChange={field.onChange} />}
          />
          <p className="text-muted-foreground mt-2 text-xs">
            Boş qalsa, daxili GameSense SVG loqosu istifadə olunur.
          </p>
        </Panel>
        <Panel title="Sosial media">
          <div className="grid gap-4">
            {SOCIAL.map(([k, label]) => (
              <Field key={k} label={label} error={errors[k]?.message}>
                <Input type="url" placeholder="https://" {...register(k)} />
              </Field>
            ))}
          </div>
        </Panel>
        <Panel title="Əlaqə">
          <div className="grid gap-4">
            {CONTACT.map(([k, label, ph]) => (
              <Field
                key={k}
                label={label}
                error={errors[k]?.message}
                hint={k === "whatsapp" ? "Boş qalsa, WhatsApp düymələri gizlənir" : undefined}
              >
                <Input placeholder={ph} {...register(k)} />
              </Field>
            ))}
          </div>
        </Panel>
        <Panel title="Çatdırılma qaydaları">
          <Field label="Mətn" error={errors.deliveryRules?.message}>
            <Textarea className="min-h-60" {...register("deliveryRules")} />
          </Field>
        </Panel>
        <Panel title="Çatdırılma üsulları" className="xl:col-span-2">
          <div className="grid gap-3">
            {methods.fields.map((m, i) => {
              const e = errors.deliveryMethods?.[i];
              return (
                <div
                  key={m.id}
                  className="grid grid-cols-2 items-start gap-3 rounded-lg border p-3 lg:grid-cols-[1.6fr_1fr_0.7fr_0.8fr_1fr_auto]"
                >
                  <Field label="Ad" error={e?.name?.message}>
                    <Input {...register(`deliveryMethods.${i}.name`)} />
                  </Field>
                  <Field label="Kod" error={e?.code?.message}>
                    <Input {...register(`deliveryMethods.${i}.code`)} />
                  </Field>
                  <Field label="Haqqı, ₼" error={e?.price?.message}>
                    <Input {...register(`deliveryMethods.${i}.price`)} />
                  </Field>
                  <Field label="Pulsuz həddi, ₼" error={e?.freeFrom?.message}>
                    <Input {...register(`deliveryMethods.${i}.freeFrom`)} />
                  </Field>
                  <Field label="Müddət" error={e?.eta?.message}>
                    <Input {...register(`deliveryMethods.${i}.eta`)} />
                  </Field>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="lg:mt-6.5"
                    aria-label={`Üsul ${i + 1}: sil`}
                    onClick={() => methods.remove(i)}
                  >
                    <Trash2 aria-hidden />
                  </Button>
                  <div className="col-span-full flex flex-wrap gap-x-6">
                    <Checkbox label="Ünvan tələb olunur" {...register(`deliveryMethods.${i}.needsAddress`)} />
                    <Checkbox label="Aktiv" {...register(`deliveryMethods.${i}.isActive`)} />
                  </div>
                </div>
              );
            })}
            <Button
              variant="outline"
              size="sm"
              className="justify-self-start"
              onClick={() =>
                methods.append({
                  code: "",
                  name: "",
                  price: "0",
                  freeFrom: "",
                  eta: "",
                  needsAddress: true,
                  isActive: true,
                })
              }
            >
              <Plus aria-hidden /> Üsul əlavə et
            </Button>
          </div>
        </Panel>
        <Panel title="Tez-tez verilən suallar" className="xl:col-span-2">
          <div className="grid gap-3">
            {faqs.fields.map((f, i) => (
              <div
                key={f.id}
                className="grid items-start gap-3 rounded-lg border p-3 sm:grid-cols-[1fr_1.6fr_auto]"
              >
                <Field label="Sual" error={errors.faqs?.[i]?.q?.message}>
                  <Input {...register(`faqs.${i}.q`)} />
                </Field>
                <Field label="Cavab" error={errors.faqs?.[i]?.a?.message}>
                  <Textarea className="min-h-11" {...register(`faqs.${i}.a`)} />
                </Field>
                <Button
                  variant="ghost"
                  size="icon"
                  className="sm:mt-6.5"
                  aria-label={`Sual ${i + 1}: sil`}
                  onClick={() => faqs.remove(i)}
                >
                  <Trash2 aria-hidden />
                </Button>
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              className="justify-self-start"
              onClick={() => faqs.append({ q: "", a: "" })}
            >
              <Plus aria-hidden /> Sual əlavə et
            </Button>
          </div>
        </Panel>
      </div>
      <SaveBar error={error}>
        <Button type="submit" loading={isSubmitting}>
          Yadda saxla
        </Button>
      </SaveBar>
    </form>
  );
}
