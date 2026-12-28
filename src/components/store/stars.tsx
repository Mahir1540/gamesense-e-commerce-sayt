import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span
      role="img"
      aria-label={`5 ulduzdan ${value.toFixed(1)}`}
      className={cn("text-warning inline-flex [&_svg]:size-4", className)}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} aria-hidden fill={value >= n - 0.25 ? "currentColor" : "none"} />
      ))}
    </span>
  );
}
