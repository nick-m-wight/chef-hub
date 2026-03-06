import { cn } from "@/lib/utils";

interface LiveIndicatorProps {
  className?: string;
}

export function LiveIndicator({ className }: LiveIndicatorProps) {
  return (
    <div className={cn("inline-flex items-center gap-1.5", className)}>
      <div className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-red" />
      </div>
      <span className="font-mono text-xs font-medium uppercase tracking-wide text-red">
        LIVE
      </span>
    </div>
  );
}
