export function PageSkeleton({ variant = "grid" }: { variant?: "grid" | "product" | "article" }) {
  if (variant === "product") {
    return (
      <div className="container-page grid gap-10 py-16 lg:grid-cols-2">
        <div className="aspect-[5/7] animate-pulse rounded-3xl bg-ink/5" />
        <div className="space-y-4">
          <div className="h-6 w-40 animate-pulse rounded bg-ink/5" />
          <div className="h-24 animate-pulse rounded bg-ink/5" />
          <div className="h-10 w-48 animate-pulse rounded bg-ink/5" />
          <div className="h-14 animate-pulse rounded-full bg-ink/5" />
          <div className="h-14 animate-pulse rounded-full bg-ink/5" />
        </div>
      </div>
    );
  }
  if (variant === "article") {
    return (
      <div className="container-page mx-auto max-w-3xl space-y-4 py-16">
        <div className="h-20 animate-pulse rounded bg-ink/5" />
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-4 animate-pulse rounded bg-ink/5" />
        ))}
      </div>
    );
  }
  return (
    <div className="container-page py-16">
      <div className="h-16 w-80 animate-pulse rounded bg-ink/5" />
      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-[5/7] animate-pulse rounded-2xl bg-ink/5" />
        ))}
      </div>
    </div>
  );
}
