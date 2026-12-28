import { useId, type ComponentProps, type ReactElement, cloneElement } from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-md border border-input bg-background px-3 text-base text-foreground placeholder:text-muted-foreground transition-colors hover:border-accent/60 focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent/50 disabled:opacity-60 aria-invalid:border-destructive md:text-sm";

export const Input = ({ className, ...p }: ComponentProps<"input">) => (
  <input className={cn(control, "h-11", className)} {...p} />
);
export const Textarea = ({ className, ...p }: ComponentProps<"textarea">) => (
  <textarea className={cn(control, "min-h-24 py-2.5", className)} {...p} />
);
export const Select = ({ className, ...p }: ComponentProps<"select">) => (
  <select className={cn(control, "h-11 pr-8", className)} {...p} />
);

export function Checkbox({ label, className, ...p }: ComponentProps<"input"> & { label: React.ReactNode }) {
  return (
    <label className={cn("flex min-h-8 cursor-pointer items-center gap-2.5 text-sm", className)}>
      <input type="checkbox" className="accent-primary size-4.5 shrink-0" {...p} />
      <span>{label}</span>
    </label>
  );
}

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactElement<{ id?: string; "aria-invalid"?: boolean; "aria-describedby"?: string }>;
}

/** Etiket, köməkçi mətn və xətanı sahəyə əlçatan şəkildə bağlayır. */
export function Field({ label, error, hint, className, children }: FieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  return (
    <div className={cn("grid content-start gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {cloneElement(children, {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error || hint ? noteId : undefined,
      })}
      {(error || hint) && (
        <p
          id={noteId}
          role={error ? "alert" : undefined}
          className={cn("text-xs", error ? "text-destructive" : "text-muted-foreground")}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}
