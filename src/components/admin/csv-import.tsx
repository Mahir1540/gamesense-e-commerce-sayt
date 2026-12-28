"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { api, errorText } from "@/lib/fetcher";

interface Result {
  created: number;
  updated: number;
  errors: string[];
}

export function CsvImport() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const m = useMutation({
    mutationFn: (f: File) => {
      const body = new FormData();
      body.set("file", f);
      return api<Result>("/api/admin/products/import", { method: "POST", body });
    },
    onSuccess: (r) => {
      if (!r.errors.length) router.refresh();
    },
  });
  return (
    <div className="grid gap-4">
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (file) m.mutate(file);
        }}
      >
        <Field label="CSV faylı">
          <Input
            type="file"
            accept=".csv,text/csv"
            className="pt-2.5"
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              m.reset();
            }}
          />
        </Field>
        <Button type="submit" disabled={!file} loading={m.isPending}>
          Import et
        </Button>
      </form>
      <div aria-live="polite" className="text-sm">
        {m.isError && <p className="text-destructive">{errorText(m.error)}</p>}
        {m.data && !m.data.errors.length && (
          <p className="text-success">
            Hazırdır: {m.data.created} yeni, {m.data.updated} yenilənən məhsul.
          </p>
        )}
        {!!m.data?.errors.length && (
          <div className="text-destructive">
            <p className="font-semibold">Heç nə dəyişdirilmədi. Bu sətirləri düzəldin:</p>
            <ul className="mt-2 list-disc pl-5">
              {m.data.errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
