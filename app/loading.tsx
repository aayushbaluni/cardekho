export default function Loading() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
      <div
        className="h-10 w-10 rounded-full border-2 border-muted border-t-primary animate-spin"
        aria-hidden
      />
      <p className="text-sm text-muted-foreground">Loading CarDekho...</p>
    </div>
  );
}
