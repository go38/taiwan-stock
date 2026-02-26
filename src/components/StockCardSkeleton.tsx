export default function StockCardSkeleton() {
  return (
    <div className="w-full max-w-lg mx-auto rounded-2xl border border-card-border bg-card-bg p-6 animate-pulse">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="h-6 w-16 rounded bg-card-border skeleton" />
          <div className="h-5 w-20 rounded bg-card-border skeleton" />
        </div>
        <div className="h-6 w-16 rounded-full bg-card-border skeleton" />
      </div>

      {/* Price */}
      <div className="mb-6">
        <div className="h-10 w-32 rounded bg-card-border skeleton mb-2" />
        <div className="h-5 w-40 rounded bg-card-border skeleton" />
      </div>

      {/* Detail grid */}
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex justify-between">
            <div className="h-4 w-12 rounded bg-card-border skeleton" />
            <div className="h-4 w-16 rounded bg-card-border skeleton" />
          </div>
        ))}
      </div>
    </div>
  );
}
