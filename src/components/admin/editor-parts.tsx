"use client";

import { useState, type ReactNode } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, Input } from "@/components/ui/form";
import { Panel } from "./ui";

export function TagInput({
  value,
  onChange,
  label,
  suggestions = [],
}: {
  value: string[];
  onChange: (v: string[]) => void;
  label: string;
  suggestions?: readonly string[];
}) {
  const [text, setText] = useState("");
  const add = (t: string) => {
    const v = t.trim();
    if (v && !value.includes(v)) onChange([...value, v]);
    setText("");
  };
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      <div className="mb-2 flex flex-wrap gap-1.5">
        {value.map((v) => (
          <span key={v} className="bg-raised inline-flex items-center gap-1 rounded pl-2.5 text-sm">
            {v}
            <button
              type="button"
              className="hover:text-destructive grid size-8 place-items-center"
              aria-label={`${v}: sil`}
              onClick={() => onChange(value.filter((x) => x !== v))}
            >
              <X className="size-3.5" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          aria-label={`${label}: əlavə et`}
          placeholder="Yazıb Enter bas"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(text);
            }
          }}
          onBlur={() => add(text)}
        />
      </div>
      {suggestions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {suggestions
            .filter((s) => !value.includes(s))
            .map((s) => (
              <Button
                key={s}
                variant="secondary"
                size="sm"
                className="h-8"
                onClick={() => onChange([...value, s])}
              >
                <Plus aria-hidden />
                {s}
              </Button>
            ))}
        </div>
      )}
    </div>
  );
}

export const FLAGS = [
  ["isFeatured", "Həftənin məhsulu (featured)"],
  ["isBestseller", "Bestseller"],
  ["isNew", "Yeni"],
  ["isCampaign", "Kampaniyada"],
] as const;
export function FlagPanel({ register }: { register: (name: (typeof FLAGS)[number][0]) => object }) {
  return (
    <Panel title="Nişanlar">
      {FLAGS.map(([name, label]) => (
        <Checkbox key={name} label={label} {...register(name)} />
      ))}
    </Panel>
  );
}

export const SaveBar = ({ error, children }: { error: string | null; children: ReactNode }) => (
  <div className="bg-background sticky bottom-0 z-10 -mx-4 mt-5 flex flex-wrap items-center gap-3 border-t px-4 py-3 lg:-mx-6 lg:px-6">
    {children}
    {error && (
      <p role="alert" className="text-destructive text-sm">
        {error}
      </p>
    )}
  </div>
);

/** İç-içə xətalar daxil olmaqla ilk xətanı tapır ki, görünməyən sahədə qalmasın. */
export function firstError(errors: object): string | null {
  for (const e of Object.values(errors) as unknown[]) {
    if (!e || typeof e !== "object") continue;
    if ("message" in e && typeof e.message === "string" && e.message) return e.message;
    const nested = firstError(Object.fromEntries(Object.entries(e).filter(([k]) => k !== "ref")));
    if (nested) return nested;
  }
  return null;
}
