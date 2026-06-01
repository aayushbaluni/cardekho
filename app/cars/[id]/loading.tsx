export default function CarDetailLoading() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="container flex h-14 items-center gap-4">
          <div className="h-9 w-9 rounded-md bg-muted animate-pulse" />
          <div className="h-4 w-48 rounded bg-muted animate-pulse" />
        </div>
      </header>

      <div className="container py-6 space-y-8">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="h-64 md:h-80 rounded-xl bg-muted animate-pulse" />
          <div className="space-y-4">
            <div className="h-4 w-24 rounded bg-muted animate-pulse" />
            <div className="h-8 w-64 rounded bg-muted animate-pulse" />
            <div className="h-10 w-32 rounded bg-muted animate-pulse" />
            <div className="h-4 w-40 rounded bg-muted animate-pulse" />
            <div className="flex gap-2">
              <div className="h-6 w-20 rounded-full bg-muted animate-pulse" />
              <div className="h-6 w-20 rounded-full bg-muted animate-pulse" />
              <div className="h-6 w-20 rounded-full bg-muted animate-pulse" />
            </div>
            <div className="h-10 w-full rounded-md bg-muted animate-pulse" />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 rounded-lg border bg-muted/50 animate-pulse" />
          ))}
        </div>

        <div className="space-y-3">
          <div className="h-6 w-32 rounded bg-muted animate-pulse" />
          <div className="h-40 rounded-lg border bg-muted/50 animate-pulse" />
        </div>

        <div className="space-y-4">
          <div className="h-6 w-40 rounded bg-muted animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-48 rounded-lg border bg-muted/50 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
