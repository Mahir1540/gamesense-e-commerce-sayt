import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const TONES = {
  neutral: "bg-raised text-foreground",
  primary: "bg-primary text-white",
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
  danger: "bg-destructive/15 text-destructive",
};
export type Tone = keyof typeof TONES;

export const Badge = ({ tone = "neutral", className, ...p }: ComponentProps<"span"> & { tone?: Tone }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
      TONES[tone],
      className,
    )}
    {...p}
  />
);

export const Skeleton = ({ className }: { className?: string }) => (
  <div aria-hidden className={cn("bg-raised animate-pulse rounded-md", className)} />
);

export function EmptyState({
  icon,
  title,
  text,
  children,
}: {
  icon?: ReactNode;
  title: string;
  text?: string;
  children?: ReactNode;
}) {
  return (
    <div className="border-input grid justify-items-center gap-3 rounded-xl border border-dashed px-6 py-14 text-center">
      {icon && <div className="text-accent [&_svg]:size-9">{icon}</div>}
      <p className="display text-xl">{title}</p>
      {text && <p className="text-muted-foreground max-w-md text-sm">{text}</p>}
      {children}
    </div>
  );
}
