import Image from "next/image";
import type { ArtKind } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { ProductArt } from "./product-art";

interface Props {
  src: string | null;
  alt: string;
  art: ArtKind;
  sizes: string;
  className?: string;
  priority?: boolean;
}

export function ProductImage({ src, alt, art, sizes, className, priority }: Props) {
  return (
    <div className={cn("bg-raised/50 @container relative overflow-hidden", className)}>
      {src ? (
        // Kənar CDN-lər admin tərəfindən seçilir, ona görə yalnız öz yükləmələrimiz optimallaşdırılır.
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          preload={priority}
          unoptimized={!src.startsWith("/uploads/")}
          className={art === "game" ? "object-cover" : "object-contain"}
        />
      ) : (
        <ProductArt kind={art} title={alt} />
      )}
    </div>
  );
}
