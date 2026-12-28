"use client";

import { useState } from "react";
import { ZoomIn } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import type { ArtKind } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { ProductImage } from "./product-image";

export function Gallery({
  images,
  name,
  art,
}: {
  images: { id: string; url: string; alt: string }[];
  name: string;
  art: ArtKind;
}) {
  const [index, setIndex] = useState(0);
  const [origin, setOrigin] = useState("50% 50%");
  const current = images[index];
  const shape = art === "game" ? "aspect-16/9" : "aspect-square";
  const alt = current?.alt || name;
  const main = (
    <ProductImage
      src={current?.url ?? null}
      alt={alt}
      art={art}
      priority
      sizes="(min-width:1024px) 600px, 100vw"
      className={cn("w-full transition-transform duration-200 motion-safe:group-hover:scale-160", shape)}
    />
  );
  return (
    <div className="grid content-start gap-3">
      <Dialog
        title={name}
        className="max-w-4xl"
        trigger={
          <button
            type="button"
            aria-label="Şəkli böyüt"
            className="group bg-card relative block w-full cursor-zoom-in overflow-hidden rounded-xl border"
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setOrigin(
                `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`,
              );
            }}
          >
            <div style={{ transformOrigin: origin }} className="[&>div]:[transform-origin:inherit]">
              {main}
            </div>
            <span className="bg-background/85 absolute right-3 bottom-3 grid size-10 place-items-center rounded-full">
              <ZoomIn className="size-5" aria-hidden />
            </span>
          </button>
        }
      >
        <ProductImage
          src={current?.url ?? null}
          alt={alt}
          art={art}
          sizes="90vw"
          className={cn("mx-auto max-h-[75dvh] w-full rounded-lg", shape)}
        />
      </Dialog>
      {images.length > 1 && (
        <div className="scroll-row flex gap-2 p-0.5">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              aria-label={`Şəkil ${i + 1}`}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                "size-18 shrink-0 overflow-hidden rounded-lg border-2",
                i === index ? "border-primary" : "border-border",
              )}
            >
              <ProductImage src={img.url} alt="" art={art} sizes="72px" className="size-full" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
