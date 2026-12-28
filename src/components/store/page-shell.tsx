import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Breadcrumbs } from "./breadcrumbs";

export const PageShell = ({
  title,
  text,
  narrow,
  children,
}: {
  title: string;
  text?: string;
  narrow?: boolean;
  children: ReactNode;
}) => (
  <div className={cn("shell py-6 lg:py-8", narrow && "max-w-4xl")}>
    <Breadcrumbs items={[{ label: title }]} />
    <h1 className="display mt-3 text-3xl sm:text-4xl">{title}</h1>
    {text && <p className="text-muted-foreground mt-2 max-w-2xl">{text}</p>}
    <div className="mt-7">{children}</div>
  </div>
);
