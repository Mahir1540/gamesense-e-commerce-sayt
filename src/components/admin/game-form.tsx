"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DownloadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { loadSteam, saveGame } from "@/features/admin/actions";
import { useAction } from "@/hooks/use-action";
import { GENRES, LICENSE_STATUS, PRODUCT_STATUS } from "@/lib/labels";
import { gameSchema, type GameData, type GameForm as Form } from "@/lib/schemas";
import { firstError, FlagPanel, SaveBar, TagInput } from "./editor-parts";
import { ImageList } from "./image-input";
import { Panel } from "./ui";

export function GameForm({
  id,
  defaults,
  baseline,
}: {
  id: string | null;
  defaults: Form;
  baseline: { stock: number; variants: Record<string, number> } | null;
}) {
  const router = useRouter();
  const { act } = useAction();
  const [error, setError] = useState<string | null>(null);
  const [loading, start] = useTransition();
  const form = useForm<Form, unknown, GameData>({
    resolver: zodResolver(gameSchema),
    defaultValues: defaults,
  });
  const {
    register,
    control,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = form;
  const license = useWatch({ control, name: "licenseStatus" });

  const importSteam = () =>
    start(async () => {
      const res = await act(
        () => loadSteam(Number(getValues("steamAppId"))),
        "Steam məlumatı dolduruldu. Yoxlayıb yadda saxlayın.",
      );
      if (!res.ok) return;
      const d = res.data;
      const opts = { shouldDirty: true, shouldValidate: true };
      // Yazılmış azərbaycanca mətnlər qorunur, yalnız boş sahələr doldurulur.
      if (!getValues("name")) setValue("name", d.name, opts);
      if (!getValues("shortDescription")) setValue("shortDescription", d.shortDescription, opts);
      setValue("developer", d.developer, opts);
      setValue("publisher", d.publisher, opts);
      if (d.releaseDate) setValue("releaseDate", d.releaseDate, opts);
      setValue("genres", [...new Set([...getValues("genres"), ...(d.genres as Form["genres"])])], opts);
      if (d.platforms.length) setValue("platforms", d.platforms, opts);
      if (d.languages.length) setValue("languages", d.languages, opts);
      setValue("steamUrl", d.steamUrl, opts);
      if (!getValues("images").some((i) => i.url === d.imageUrl))
        setValue("images", [{ url: d.imageUrl, alt: d.name }, ...getValues("images")], opts);
    });

  const submit = form.handleSubmit(
    async () => {
      setError(null);
      const res = await act(() => saveGame(id, getValues(), baseline), "Oyun yadda saxlanıldı");
      if (!res.ok) setError(res.error);
      else router.push("/admin/oyunlar");
    },
    (e) => setError(firstError(e) ?? "Formanı yoxlayın"),
  );

  return (
    <form noValidate onSubmit={submit}>
      <div className="grid items-start gap-5 xl:grid-cols-[1.7fr_1fr]">
        <div className="grid gap-5">
          <Panel title="Steam">
            <div className="grid items-start gap-4 sm:grid-cols-[10rem_auto_1fr]">
              <Field label="Steam App ID" error={errors.steamAppId?.message}>
                <Input inputMode="numeric" {...register("steamAppId")} />
              </Field>
              <Button variant="outline" className="sm:mt-6.5" loading={loading} onClick={importSteam}>
                <DownloadCloud aria-hidden /> Steam-dən doldur
              </Button>
              <Field
                label="Rəsmi Steam linki"
                hint="Steam-də yoxdursa, boş saxlayın"
                error={errors.steamUrl?.message}
              >
                <Input type="url" {...register("steamUrl")} />
              </Field>
            </div>
          </Panel>
          <Panel title="Oyun məlumatı">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Oyunun adı" error={errors.name?.message} className="sm:col-span-2">
                <Input {...register("name")} />
              </Field>
              <Field label="Developer" error={errors.developer?.message}>
                <Input {...register("developer")} />
              </Field>
              <Field label="Publisher" error={errors.publisher?.message}>
                <Input {...register("publisher")} />
              </Field>
              <Field label="Buraxılış tarixi" error={errors.releaseDate?.message}>
                <Input type="date" {...register("releaseDate")} />
              </Field>
              <Field label="SKU" error={errors.sku?.message}>
                <Input {...register("sku")} />
              </Field>
              <Field
                label="URL (slug)"
                hint="Boş qalsa, addan yaradılır"
                error={errors.slug?.message}
                className="sm:col-span-2"
              >
                <Input {...register("slug")} />
              </Field>
              <Field label="Qısa təsvir" error={errors.shortDescription?.message} className="sm:col-span-2">
                <Input {...register("shortDescription")} />
              </Field>
              <Field label="Ətraflı təsvir" error={errors.description?.message} className="sm:col-span-2">
                <Textarea className="min-h-32" {...register("description")} />
              </Field>
            </div>
            <fieldset className="mt-5">
              <legend className="mb-1 text-sm font-medium">Janrlar</legend>
              <div className="grid grid-cols-2 sm:grid-cols-4">
                {GENRES.map((g) => (
                  <Checkbox key={g} label={g} value={g} {...register("genres")} />
                ))}
              </div>
              {errors.genres && (
                <p role="alert" className="text-destructive text-xs">
                  {errors.genres.message}
                </p>
              )}
            </fieldset>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Controller
                control={control}
                name="platforms"
                render={({ field }) => (
                  <TagInput
                    label="Platformalar"
                    value={field.value}
                    onChange={field.onChange}
                    suggestions={["Windows", "macOS", "Linux", "Steam Deck"]}
                  />
                )}
              />
              <Controller
                control={control}
                name="languages"
                render={({ field }) => (
                  <TagInput
                    label="Dillər"
                    value={field.value}
                    onChange={field.onChange}
                    suggestions={["İngilis", "Rus", "Türk", "Azərbaycan"]}
                  />
                )}
              />
            </div>
          </Panel>
          <Panel title="Şəkillər">
            <p className="text-muted-foreground mb-3 text-sm">
              Yalnız rəsmi Steam API şəkli və ya istifadə hüququnuz olan şəkil. Şəkil yoxdursa, saytda
              orijinal placeholder görünür.
            </p>
            <Controller
              control={control}
              name="images"
              render={({ field }) => <ImageList value={field.value} onChange={field.onChange} />}
            />
          </Panel>
        </div>
        <div className="grid gap-5">
          <Panel title="Satış hüququ">
            <div className="grid gap-4">
              <Field label="Lisenziya növü">
                <Select {...register("licenseStatus")}>
                  {Object.entries(LICENSE_STATUS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                label="Hüququn istinadı"
                hint="Distribütor və müqavilə nömrəsi. Yalnız admin görür."
                error={errors.licenseNote?.message}
              >
                <Textarea {...register("licenseNote")} />
              </Field>
              {license === "CATALOG_ONLY" && (
                <p className="bg-warning/15 text-warning rounded-md p-3 text-sm">
                  Kataloq rejimi: sifariş serverdə bağlıdır.
                </p>
              )}
            </div>
          </Panel>
          <Panel title="Qiymət və mövcudluq">
            <div className="grid gap-4">
              <Field label="Status">
                <Select {...register("status")}>
                  {Object.entries(PRODUCT_STATUS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Qiyməti dəyiş, ₼" error={errors.price?.message}>
                <Input inputMode="decimal" {...register("price")} />
              </Field>
              <Field label="Köhnə qiymət, ₼" error={errors.oldPrice?.message}>
                <Input inputMode="decimal" {...register("oldPrice")} />
              </Field>
              <Checkbox label="Mövcuddur" {...register("isAvailable")} />
              <Field label="Açar / gift sayı" error={errors.stock?.message}>
                <Input inputMode="numeric" {...register("stock")} />
              </Field>
            </div>
          </Panel>
          <FlagPanel register={register} />
          <Panel title="SEO">
            <div className="grid gap-4">
              <Field label="SEO title" error={errors.seoTitle?.message}>
                <Input {...register("seoTitle")} />
              </Field>
              <Field label="SEO description" error={errors.seoDescription?.message}>
                <Textarea {...register("seoDescription")} />
              </Field>
            </div>
          </Panel>
        </div>
      </div>
      <SaveBar error={error}>
        <Button type="submit" loading={isSubmitting}>
          Yadda saxla
        </Button>
        <Button asChild variant="outline">
          <Link href="/admin/oyunlar">İmtina</Link>
        </Button>
      </SaveBar>
    </form>
  );
}
