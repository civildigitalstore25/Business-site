import { Skeleton } from "@/components/ui/skeleton";

const STAT_CARDS = 4;
const PANELS = 4;

export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy aria-live="polite">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: STAT_CARDS }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: PANELS }, (_, i) => (
          <Skeleton key={i} className="h-80 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
