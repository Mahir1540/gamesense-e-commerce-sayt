"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { saveProduct } from "@/features/admin/actions";
import { useAction } from "@/hooks/use-action";
import { CONNECTIVITY, PRODUCT_STATUS } from "@/lib/labels";
import { discountPercent, parseMoney } from "@/lib/money";
import { productSchema, type ProductData, type ProductForm as Form } from "@/lib/schemas";
import { firstError, FlagPanel, SaveBar, TagInput } from "./editor-parts";
import { ImageList } from "./image-input";
import { Panel } from "./ui";

interface Props {
  id: string | null;
  defaults: Form;
  baseline: { stock: number; variants: Record<string, number> } | null;
  brands: { id: string; name: string }[];
  categories: { id: string; name: string }[];
}

export function ProductForm({ id, defaults, baseline, brands, categories }: Props) {
  const router = useRouter();
  const { act } = useAction();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<Form, unknown, ProductData>({
    resolver: zodResolver(productSchema),
    defaultValues: defaults,
  });
  const {
    register,
    control,
    formState: { errors, isSubmitting },
  } = form;
  const specs = useFieldArray({ control, name: "specs" });
  const variants = useFieldArray({ control, name: "variants", keyName: "key" });
  const [price, oldPrice] = useWatch({ control, name: ["price", "oldPrice"] });
  const discount = discountPercent(parseMoney(price) ?? 0, parseMoney(oldPrice));
  const hasVariants = variants.fields.length > 0;

  const submit = form.handleSubmit(
    async () => {
      setError(null);
      const res = await act(() => saveProduct(id, form.getValues(), baseline), "Məhsul yadda saxlanıldı");
      if (!res.ok) setError(res.error);
      else router.push("/admin/mehsullar");
    },
    (e) => setError(firstError(e) ?? "Formanı yoxlayın"),
  );

  return (
    <form noValidate onSubmit={submit}>
      <div className="grid items-start gap-5 xl:grid-cols-[1.7fr_1fr]">
        <div className="grid gap-5">
          <Panel title="Əsas məlumat">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Məhsul adı" error={errors.name?.message} className="sm:col-span-2">
                <Input {...register("name")} />
              </Field>
              <Field label="SKU" error={errors.sku?.message}>
                <Input {...register("sku")} />
              </Field>
              <Field label="URL (slug)" hint="Boş qalsa, addan yaradılır" error={errors.slug?.message}>
                <Input {...register("slug")} />
              </Field>
              <Field label="Brend" error={errors.brandId?.message}>
                <Select {...register("brandId")}>
                  <option value="">Brendsiz</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Kateqoriya" error={errors.categoryId?.message}>
                <Select {...register("categoryId")}>
                  <option value="">Seçin</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Qısa təsvir" error={errors.shortDescription?.message} className="sm:col-span-2">
                <Input {...register("shortDescription")} />
              </Field>
              <Field label="Ətraflı təsvir" error={errors.description?.message} className="sm:col-span-2">
                <Textarea className="min-h-40" {...register("description")} />
              </Field>
            </div>
          </Panel>
          <Panel title="Şəkillər">
            <Controller
              control={control}
              name="images"
              render={({ field }) => <ImageList value={field.value} onChange={field.onChange} />}
            />
          </Panel>
          <Panel title="Variantlar">
            <p className="text-muted-foreground mb-3 text-sm">
              Rəng və ya versiya fərqi varsa əlavə edin. Məhsulun stoku variantların cəmi olur.
            </p>
            <div className="grid gap-3">
              {variants.fields.map((v, i) => {
                const e = errors.variants?.[i];
                return (
                  <div
                    key={v.key}
                    className="grid grid-cols-2 items-start gap-2 rounded-lg border p-3 lg:grid-cols-[1.2fr_1.2fr_1fr_0.8fr_0.7fr_auto]"
                  >
                    <Field label="Ad" error={e?.name?.message}>
                      <Input {...register(`variants.${i}.name`)} />
                    </Field>
                    <Field label="SKU" error={e?.sku?.message}>
                      <Input {...register(`variants.${i}.sku`)} />
                    </Field>
                    <Field label="Rəng kodu" error={e?.colorHex?.message}>
                      <Input placeholder="#0a66ff" {...register(`variants.${i}.colorHex`)} />
                    </Field>
                    <Field label="Fərq, ₼" error={e?.priceDelta?.message}>
                      <Input {...register(`variants.${i}.priceDelta`)} />
                    </Field>
                    <Field label="Stok" error={e?.stock?.message}>
                      <Input inputMode="numeric" {...register(`variants.${i}.stock`)} />
                    </Field>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="lg:mt-6.5"
                      aria-label={`Variant ${i + 1}: sil`}
                      onClick={() => variants.remove(i)}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  </div>
                );
              })}
              <Button
                variant="outline"
                size="sm"
                className="justify-self-start"
                onClick={() =>
                  variants.append({ name: "", sku: "", colorHex: "", priceDelta: "0", stock: "0" })
                }
              >
                <Plus aria-hidden /> Variant əlavə et
              </Button>
            </div>
          </Panel>
          <Panel title="Texniki xüsusiyyətlər">
            <div className="mb-5 grid gap-4 sm:grid-cols-2">
              <Field label="Sensor tipi" error={errors.sensorType?.message}>
                <Input {...register("sensorType")} />
              </Field>
              <Field label="Maksimum DPI" error={errors.dpi?.message}>
                <Input inputMode="numeric" {...register("dpi")} />
              </Field>
              <Field label="Switch tipi" error={errors.switchType?.message}>
                <Input {...register("switchType")} />
              </Field>
              <Field label="Bağlantı">
                <Select {...register("connectivity")}>
                  <option value="">Yoxdur</option>
                  {Object.entries(CONNECTIVITY).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="sm:col-span-2">
                <Controller
                  control={control}
                  name="colors"
                  render={({ field }) => (
                    <TagInput
                      label="Rənglər (filter üçün)"
                      value={field.value}
                      onChange={field.onChange}
                      suggestions={["Qara", "Ağ", "Mavi", "Çəhrayı", "Boz"]}
                    />
                  )}
                />
              </div>
            </div>
            <div className="grid gap-2">
              {specs.fields.map((s, i) => (
                <div key={s.id} className="flex items-start gap-2">
                  <Input
                    aria-label={`Xüsusiyyət ${i + 1}: ad`}
                    placeholder="Çəki"
                    aria-invalid={Boolean(errors.specs?.[i]?.label)}
                    {...register(`specs.${i}.label`)}
                  />
                  <Input
                    aria-label={`Xüsusiyyət ${i + 1}: dəyər`}
                    placeholder="63 q"
                    aria-invalid={Boolean(errors.specs?.[i]?.value)}
                    {...register(`specs.${i}.value`)}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Xüsusiyyət ${i + 1}: sil`}
                    onClick={() => specs.remove(i)}
                  >
                    <Trash2 aria-hidden />
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                className="justify-self-start"
                onClick={() => specs.append({ label: "", value: "" })}
              >
                <Plus aria-hidden /> Xüsusiyyət əlavə et
              </Button>
            </div>
          </Panel>
        </div>
        <div className="grid gap-5">
          <Panel title="Qiymət və stok">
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
              <Field label="Qiymət, ₼" error={errors.price?.message}>
                <Input inputMode="decimal" {...register("price")} />
              </Field>
              <Field
                label="Köhnə qiymət, ₼"
                hint={discount ? `Endirim: ${discount}%` : "Endirim üçün yazın, faiz avtomatik hesablanır"}
                error={errors.oldPrice?.message}
              >
                <Input inputMode="decimal" {...register("oldPrice")} />
              </Field>
              <Field
                label="Stok sayı"
                hint={hasVariants ? "Variantların cəmindən hesablanır" : undefined}
                error={errors.stock?.message}
              >
                <Input inputMode="numeric" readOnly={hasVariants} {...register("stock")} />
              </Field>
              <Field
                label="“Azalır” xəbərdarlığı"
                hint="Stok bu saya çatanda göstərilir"
                error={errors.lowStockAt?.message}
              >
                <Input inputMode="numeric" {...register("lowStockAt")} />
              </Field>
              <Field label="Zəmanət, ay" error={errors.warrantyMonths?.message}>
                <Input inputMode="numeric" {...register("warrantyMonths")} />
              </Field>
            </div>
          </Panel>
          <FlagPanel register={register} />
          <Panel title="SEO">
            <div className="grid gap-4">
              <Field label="SEO title" hint="Boş qalsa, məhsulun adı" error={errors.seoTitle?.message}>
                <Input {...register("seoTitle")} />
              </Field>
              <Field
                label="SEO description"
                hint="Boş qalsa, qısa təsvir"
                error={errors.seoDescription?.message}
              >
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
          <Link href="/admin/mehsullar">İmtina</Link>
        </Button>
      </SaveBar>
    </form>
  );
}
