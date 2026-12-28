"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";

const KEY = "gs-cookie-ok";
function accepted() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return true;
  }
}

export function CookieNotice() {
  const hydrated = useHydrated();
  const [closed, setClosed] = useState(false);
  if (!hydrated || closed || accepted()) return null;
  return (
    <section
      aria-label="Cookie bildirişi"
      className="bg-card fixed inset-x-3 bottom-17 z-40 flex items-center gap-4 rounded-lg border p-4 shadow-2xl sm:right-auto sm:max-w-md lg:bottom-6 lg:left-6"
    >
      <p className="text-sm">
        Yalnız sayt işləsin deyə zəruri cookie istifadə edirik. İzləmə yoxdur.{" "}
        <Link href="/melumat/mexfilik-siyaseti" className="text-accent underline">
          Ətraflı
        </Link>
      </p>
      <Button
        size="sm"
        onClick={() => {
          try {
            localStorage.setItem(KEY, "1");
          } catch {
            /* gizli rejim */
          }
          setClosed(true);
        }}
      >
        Razıyam
      </Button>
    </section>
  );
}
