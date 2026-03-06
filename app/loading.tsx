export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-signal border-t-transparent rounded-full animate-spin" />
        <p className="text-mid font-mono text-sm">Loading...</p>
      </div>
    </div>
  );
}
