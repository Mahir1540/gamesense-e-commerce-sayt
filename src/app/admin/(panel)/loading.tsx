import { Skeleton } from "@/components/ui/misc";

export default function Loading() {
  return (
    <div role="status" aria-label="Yüklənir" className="grid gap-4">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="h-12" />
      <Skeleton className="h-96" />
    </div>
  );
}
