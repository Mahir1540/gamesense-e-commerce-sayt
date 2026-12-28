import { ChevronDown } from "lucide-react";

export const FaqList = ({ items }: { items: { q: string; a: string }[] }) => (
  <div className="divide-y border-y">
    {items.map((f) => (
      <details key={f.q} className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold hover:text-accent [&::-webkit-details-marker]:hidden">
          {f.q}<ChevronDown aria-hidden className="size-5 shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <p className="max-w-[65ch] pb-5 whitespace-pre-line text-muted-foreground">{f.a}</p>
      </details>
    ))}
  </div>
);
