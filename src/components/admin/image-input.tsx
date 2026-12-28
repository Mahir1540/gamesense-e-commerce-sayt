"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { api, errorText } from "@/lib/fetcher";
import { cn } from "@/lib/utils";

export interface ImageValue {
  url: string;
  alt: string;
}

export function DropZone({
  onUploaded,
  multiple,
}: {
  onUploaded: (urls: string[]) => void;
  multiple?: boolean;
}) {
  const id = useId();
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(0);
  const upload = async (files: File[]) => {
    const list = (multiple ? files : files.slice(0, 1)).slice(0, 12);
    if (!list.length) return;
    setBusy(list.length);
    const urls: string[] = [];
    for (const file of list) {
      try {
        const body = new FormData();
        body.set("file", file);
        urls.push((await api<{ url: string }>("/api/admin/upload", { method: "POST", body })).url);
      } catch (e) {
        toast.error(`${file.name}: ${errorText(e)}`);
      }
      setBusy((n) => n - 1);
    }
    if (urls.length) onUploaded(urls);
  };
  return (
    <label
      htmlFor={id}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        void upload([...e.dataTransfer.files]);
      }}
      className={cn(
        "has-focus-visible:outline-accent grid cursor-pointer place-items-center gap-1.5 rounded-lg border-2 border-dashed p-5 text-center text-sm has-focus-visible:outline-2",
        over ? "border-primary bg-primary/10" : "border-input hover:border-accent",
      )}
    >
      {busy ? (
        <Loader2 className="text-accent size-6 animate-spin" aria-hidden />
      ) : (
        <ImagePlus className="text-accent size-6" aria-hidden />
      )}
      <span role="status">
        {busy ? `Yüklənir, qalan: ${busy}` : `Şəkl${multiple ? "ləri" : "i"} bura at və ya seç`}
      </span>
      <span className="text-muted-foreground text-xs">JPG, PNG, WebP, AVIF. Ən çox 4 MB</span>
      <input
        id={id}
        type="file"
        className="sr-only"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple={multiple}
        disabled={busy > 0}
        onChange={(e) => {
          void upload([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />
    </label>
  );
}

const Thumb = ({ url }: { url: string }) => (
  <Image
    src={url}
    alt=""
    width={96}
    height={96}
    unoptimized
    className="bg-raised size-24 shrink-0 rounded-md object-contain"
  />
);

export function SingleImage({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  if (!value) return <DropZone onUploaded={([url]) => url && onChange(url)} />;
  return (
    <div className="flex items-center gap-3">
      <Thumb url={value} />
      <Button variant="outline" size="sm" onClick={() => onChange("")}>
        <Trash2 aria-hidden /> Şəkli sil
      </Button>
    </div>
  );
}

/** Sıra həm sürüşdürməklə, həm də düymələrlə (klaviatura) dəyişir. Birinci şəkil əsasdır. */
export function ImageList({ value, onChange }: { value: ImageValue[]; onChange: (v: ImageValue[]) => void }) {
  const [drag, setDrag] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    const next = [...value];
    const [item] = next.splice(from, 1);
    if (item) next.splice(to, 0, item);
    onChange(next);
  };
  return (
    <div className="grid gap-3">
      <DropZone
        multiple
        onUploaded={(urls) => onChange([...value, ...urls.map((url) => ({ url, alt: "" }))].slice(0, 12))}
      />
      <ul className="grid gap-2">
        {value.map((img, i) => (
          <li
            key={img.url}
            draggable
            onDragStart={() => setDrag(i)}
            onDragEnd={() => setDrag(null)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (drag !== null) move(drag, i);
            }}
            className={cn(
              "flex cursor-grab items-center gap-3 rounded-lg border p-2",
              drag === i && "opacity-50",
            )}
          >
            <Thumb url={img.url} />
            <div className="grid min-w-0 grow gap-2">
              <Input
                aria-label={`Şəkil ${i + 1}: təsvir (alt)`}
                placeholder="Şəklin təsviri (alt)"
                value={img.alt}
                maxLength={200}
                onChange={(e) => onChange(value.map((x, n) => (n === i ? { ...x, alt: e.target.value } : x)))}
              />
              <div className="flex flex-wrap items-center gap-1">
                {i === 0 ? (
                  <span className="text-accent flex items-center gap-1 px-2 text-xs font-semibold">
                    <Star className="size-3.5 fill-current" aria-hidden /> Əsas şəkil
                  </span>
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => move(i, 0)}>
                    Əsas et
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={i === 0}
                  aria-label="Əvvələ çək"
                  onClick={() => move(i, i - 1)}
                >
                  <ArrowLeft aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={i === value.length - 1}
                  aria-label="Sona çək"
                  onClick={() => move(i, i + 1)}
                >
                  <ArrowRight aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Şəkli sil"
                  onClick={() => onChange(value.filter((_, n) => n !== i))}
                >
                  <Trash2 aria-hidden />
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
