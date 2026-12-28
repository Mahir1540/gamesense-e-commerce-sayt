"use client";

import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { deleteSubscriber, moderateReview } from "@/features/admin/actions";
import { useAction } from "@/hooks/use-action";

export function ReviewButtons({ id, status }: { id: string; status: "PENDING" | "APPROVED" | "REJECTED" }) {
  const { run, pending } = useAction();
  return (
    <div className="flex justify-end gap-2">
      {status !== "APPROVED" && (
        <Button
          size="sm"
          variant="secondary"
          disabled={pending}
          onClick={() => run(() => moderateReview(id, "APPROVED"), "Rəy dərc olundu")}
        >
          Dərc et
        </Button>
      )}
      {status !== "REJECTED" && (
        <Button
          size="sm"
          variant="ghost"
          disabled={pending}
          onClick={() => run(() => moderateReview(id, "REJECTED"), "Rəy rədd edildi")}
        >
          Rədd et
        </Button>
      )}
    </div>
  );
}

export function SubscriberDelete({ id, email }: { id: string; email: string }) {
  const { act } = useAction();
  return (
    <Confirm
      title="Abunəçi silinsin?"
      description={`${email} siyahıdan həmişəlik silinəcək.`}
      confirmLabel="Abunəçini sil"
      onConfirm={() => act(() => deleteSubscriber(id), "Silindi")}
      trigger={
        <Button size="sm" variant="ghost">
          Sil
        </Button>
      }
    />
  );
}
