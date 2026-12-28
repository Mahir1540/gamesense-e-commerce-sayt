"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { retryPayment } from "@/features/shop/actions";

export function PayButton({ number, token }: { number: string; token: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      loading={pending}
      onClick={() =>
        start(async () => {
          const res = await retryPayment(number, token);
          if (res.ok) window.location.assign(res.data.url);
          else toast.error(res.error);
        })
      }
    >
      Kartla ödə
    </Button>
  );
}
