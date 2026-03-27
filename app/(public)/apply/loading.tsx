export default function ApplyLoading() {
  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="mb-10 text-center space-y-3">
        <div className="h-8 w-48 bg-raised rounded-lg mx-auto animate-pulse" />
        <div className="h-4 w-72 bg-raised rounded mx-auto animate-pulse" />
      </div>
      <div className="bg-panel border border-raised rounded-2xl p-8 space-y-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-3 w-24 bg-raised rounded animate-pulse" />
            <div className="h-12 bg-raised rounded-lg animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
