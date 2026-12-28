import type { ReactNode } from "react";

export const AuthCard = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="shell flex max-w-md flex-col py-14">
    <h1 className="display mb-6 text-3xl">{title}</h1>
    <div className="bg-card rounded-xl border p-6">{children}</div>
  </div>
);
