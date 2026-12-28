import { Skeleton } from "@/components/ui/misc";

export default function Loading() {
  return (
    <div role="status" aria-label="Yüklənir" className="grid gap-3">
      <Skeleton className="h-8 w-52" />
      <Skeleton className="h-24" />
      <Skeleton className="h-24" />
    </div>
  );
}
