"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { Dialog } from "@/components/ui/dialog";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { Badge, EmptyState } from "@/components/ui/misc";
import { saveEntity, toggleDeleted } from "@/features/admin/actions";
import { CRUD, type CrudField, type Entity, type Values } from "@/features/admin/crud-config";
import { useAction } from "@/hooks/use-action";
import { SingleImage } from "./image-input";
import { Table } from "./ui";

export interface CrudRow {
  id: string;
  label: string;
  deleted: boolean;
  active: boolean;
  cells: string[];
  values: Values;
}

function CrudForm({ entity, row, onDone }: { entity: Entity; row: CrudRow | null; onDone: () => void }) {
  const cfg = CRUD[entity];
  const { act } = useAction();
  const form = useForm<Values, unknown, unknown>({
    resolver: zodResolver(cfg.schema),
    defaultValues: row?.values ?? cfg.defaults,
  });
  const { errors, isSubmitting } = form.formState;
  const control = (f: CrudField) => {
    const reg = form.register(f.name);
    if (f.type === "checkbox") return <Checkbox key={f.name} label={f.label} {...reg} />;
    if (f.type === "image")
      return (
        <div key={f.name}>
          <p className="mb-1.5 text-sm font-medium">{f.label}</p>
          <Controller
            control={form.control}
            name={f.name}
            render={({ field }) => <SingleImage value={String(field.value)} onChange={field.onChange} />}
          />
          {f.hint && <p className="text-muted-foreground mt-1 text-xs">{f.hint}</p>}
        </div>
      );
    return (
      <Field key={f.name} label={f.label} hint={f.hint} error={errors[f.name]?.message}>
        {f.type === "textarea" ? (
          <Textarea {...reg} />
        ) : f.type === "select" ? (
          <Select {...reg}>
            {Object.entries(f.options ?? {}).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        ) : (
          <Input
            type={f.type === "datetime" ? "datetime-local" : "text"}
            inputMode={f.type === "number" ? "numeric" : undefined}
            {...reg}
          />
        )}
      </Field>
    );
  };
  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={form.handleSubmit(async () => {
        const res = await act(
          () => saveEntity(entity, row?.id ?? null, form.getValues()),
          "Yadda saxlanıldı",
        );
        if (res.ok) onDone();
      })}
    >
      {cfg.fields.map(control)}
      <Button type="submit" loading={isSubmitting}>
        Yadda saxla
      </Button>
    </form>
  );
}

export function CrudManager({ entity, head, rows }: { entity: Entity; head: string[]; rows: CrudRow[] }) {
  const cfg = CRUD[entity];
  const [editing, setEditing] = useState<CrudRow | "new" | null>(null);
  const [showDeleted, setShowDeleted] = useState(false);
  const { act, run, pending } = useAction();
  const shown = rows.filter((r) => r.deleted === showDeleted);
  const deletedCount = rows.filter((r) => r.deleted).length;
  return (
    <>
      {!cfg.fixed && (
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Button onClick={() => setEditing("new")}>
            <Plus aria-hidden /> Yeni {cfg.noun}
          </Button>
          {(deletedCount > 0 || showDeleted) && (
            <Checkbox
              label={`Silinmişlər (${deletedCount})`}
              checked={showDeleted}
              onChange={(e) => setShowDeleted(e.target.checked)}
            />
          )}
        </div>
      )}
      {shown.length === 0 ? (
        <EmptyState title={showDeleted ? "Silinmiş yazı yoxdur" : `Hələ ${cfg.noun} yoxdur`} />
      ) : (
        <Table
          head={[
            ...head,
            "Status",
            <span key="a" className="sr-only">
              Əməliyyat
            </span>,
          ]}
        >
          {shown.map((r) => (
            <tr key={r.id}>
              {r.cells.map((c, i) => (
                <td key={i} className={i ? "text-muted-foreground" : "font-medium"}>
                  {c}
                </td>
              ))}
              <td>
                <Badge tone={r.active ? "success" : "neutral"}>{r.active ? "Aktiv" : "Deaktiv"}</Badge>
              </td>
              <td>
                <div className="flex justify-end gap-1">
                  {r.deleted ? (
                    <Button
                      variant="outline"
                      size="sm"
                      loading={pending}
                      onClick={() => run(() => toggleDeleted(entity, r.id, false), "Bərpa olundu")}
                    >
                      <RotateCcw aria-hidden /> Bərpa et
                    </Button>
                  ) : (
                    <>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`${r.label}: redaktə et`}
                        onClick={() => setEditing(r)}
                      >
                        <Pencil aria-hidden />
                      </Button>
                      {!cfg.fixed && (
                        <Confirm
                          title={`“${r.label}” silinsin?`}
                          description="Saytdan yığışdırılacaq. “Silinmişlər” siyahısından bərpa etmək olar."
                          confirmLabel="Sil"
                          onConfirm={() => act(() => toggleDeleted(entity, r.id, true), "Silindi")}
                          trigger={
                            <Button variant="ghost" size="icon-sm" aria-label={`${r.label}: sil`}>
                              <Trash2 aria-hidden />
                            </Button>
                          }
                        />
                      )}
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}
      <Dialog
        title={editing === "new" ? `Yeni ${cfg.noun}` : `Redaktə: ${editing?.label ?? ""}`}
        open={editing !== null}
        onOpenChange={(o) => {
          if (!o) setEditing(null);
        }}
      >
        {editing && (
          <CrudForm
            entity={entity}
            row={editing === "new" ? null : editing}
            onDone={() => setEditing(null)}
          />
        )}
      </Dialog>
    </>
  );
}
