import { Card } from "@/components/ui";

export default function WatchLoading() {
  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-b from-deep to-bg border-b border-raised">
        <div className="container mx-auto px-4 py-16 text-center">
          <div className="h-12 w-3/4 mx-auto bg-panel animate-pulse rounded mb-4" />
          <div className="h-6 w-1/2 mx-auto bg-panel animate-pulse rounded" />
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <div className="aspect-video bg-raised animate-pulse" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-raised animate-pulse rounded" />
                <div className="h-4 w-2/3 bg-raised animate-pulse rounded" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
