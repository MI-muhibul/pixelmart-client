export default function GlobalLoading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 rounded-full border-2 border-border border-t-accent animate-spin" />
        <p className="text-sm font-medium text-muted-foreground tracking-wide">
          Loading PixelMart...
        </p>
      </div>
    </div>
  );
}
