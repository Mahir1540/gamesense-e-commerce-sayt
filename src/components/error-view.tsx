"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export function ErrorView({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="shell grid min-h-[60vh] place-content-center justify-items-center gap-4 py-16 text-center">
      <p className="display text-accent text-8xl italic">500</p>
      <h1 className="display text-2xl">Səhifə yüklənmədi</h1>
      <p className="text-muted-foreground max-w-md">
        Problem bizdədir. Yenidən cəhd edin, təkrarlanarsa bizə yazın
        {error.digest ? ` (kod: ${error.digest})` : ""}.
      </p>
      <Button onClick={reset}>Yenidən cəhd et</Button>
    </div>
  );
}
