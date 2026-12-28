import { useTransition } from "react";
import { toast } from "sonner";
import type { ActionResult } from "@/lib/result";

/** Server action-u toast və loading vəziyyəti ilə icra edir. */
export function useAction() {
  const [pending, start] = useTransition();
  const act = async <T>(
    fn: () => Promise<ActionResult<T>>,
    success?: string | ((data: T) => string),
  ): Promise<ActionResult<T>> => {
    let res: ActionResult<T>;
    try {
      res = await fn();
    } catch {
      res = { ok: false, error: "Server cavab vermədi. İnterneti yoxlayıb yenidən cəhd edin." };
    }
    if (!res.ok) toast.error(res.error);
    else if (success) toast.success(typeof success === "function" ? success(res.data) : success);
    return res;
  };
  return {
    pending,
    act,
    run: <T>(...args: Parameters<typeof act<T>>) =>
      start(async () => {
        await act(...args);
      }),
  };
}
