const Skeleton = ({ className }: { className?: string }) => (
  <div className={`animate-pulse bg-secondary rounded ${className || ""}`} />
);

const LoadingSkeleton = () => (
  <div className="max-w-7xl mx-auto px-6 py-8 space-y-5">
    {/* Header */}
    <Skeleton className="h-6 w-80" />
    <Skeleton className="h-4 w-96" />

    {/* Metric cards */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-card border border-border rounded-lg p-3 space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-3 w-40" />
        </div>
      ))}
    </div>

    {/* Chart */}
    <Skeleton className="h-[320px]" />

    {/* Two columns */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="bg-card border border-border rounded-lg p-4 space-y-3">
        <Skeleton className="h-4 w-36" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2 py-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-full" />
          </div>
        ))}
      </div>
      <div className="bg-card border border-border rounded-lg p-4 space-y-3">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    </div>
  </div>
);

export default LoadingSkeleton;
