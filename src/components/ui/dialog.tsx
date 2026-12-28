"use client";

import type { ReactNode } from "react";
import { Dialog as D } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
  title: string;
  description?: string;
  children: ReactNode;
  side?: "center" | "left" | "right";
  className?: string;
}

const SIDE = {
  center:
    "top-1/2 left-1/2 max-h-[90dvh] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl border",
  left: "inset-y-0 left-0 w-80 max-w-[88vw] border-r",
  right: "inset-y-0 right-0 w-96 max-w-[92vw] border-l",
};

export function Dialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  side = "center",
  className,
}: Props) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <D.Trigger asChild>{trigger}</D.Trigger>}
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <D.Content
          {...(!description && { "aria-describedby": undefined })}
          className={cn(
            "bg-card text-foreground fixed z-50 flex flex-col overflow-y-auto overscroll-contain p-5 shadow-2xl outline-none",
            SIDE[side],
            className,
          )}
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <D.Title className="display text-lg">{title}</D.Title>
              {description && (
                <D.Description className="text-muted-foreground mt-1 text-sm">{description}</D.Description>
              )}
            </div>
            <D.Close
              className="hover:bg-raised -m-2 grid size-11 shrink-0 place-items-center rounded-md"
              aria-label="Bağla"
            >
              <X className="size-5" />
            </D.Close>
          </div>
          {children}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
export const DialogClose = D.Close;
