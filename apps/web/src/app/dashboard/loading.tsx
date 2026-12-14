import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
export default function Loading() {
  return (
    <div className="space-y-6" role="status">
      <p className="flex items-center gap-2 text-sm font-medium text-primary [&_svg]:size-4">
        <Spinner /> Carregando espaço de trabalho…
      </p>
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((x) => (
          <Skeleton key={x} className="h-32" />
        ))}
      </div>
      <Skeleton className="h-80" />
    </div>
  );
}
