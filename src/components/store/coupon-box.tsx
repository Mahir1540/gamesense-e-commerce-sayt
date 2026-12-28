"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import type { Quote } from "@/lib/types";
import { useCart } from "@/stores/cart";

export function CouponBox({ applied }: { applied: Quote["coupon"] }) {
  const { coupon, setCoupon } = useCart();
  const [code, setCode] = useState(coupon);
  if (coupon && applied && !applied.error) {
    return (
      <p className="bg-success/10 text-success flex items-center justify-between rounded-md py-1 pl-3 text-sm">
        <span>
          <strong>{applied.code}</strong> kuponu tətbiq olundu
        </span>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Kuponu sil"
          onClick={() => {
            setCoupon("");
            setCode("");
          }}
        >
          <X aria-hidden />
        </Button>
      </p>
    );
  }
  return (
    <form
      className="flex items-start gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        setCoupon(code.trim().toUpperCase());
      }}
    >
      <Field label="Kupon kodu" className="grow" error={(coupon && applied?.error) || undefined}>
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoComplete="off"
          className="uppercase"
          lang="en"
        />
      </Field>
      <Button type="submit" variant="secondary" className="mt-6.5">
        Tətbiq et
      </Button>
    </form>
  );
}
