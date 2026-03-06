import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md px-2 py-1 text-xs font-mono font-medium uppercase tracking-wide",
  {
    variants: {
      variant: {
        live: "bg-red/20 text-red border border-red/40",
        cuisine: "bg-amber/15 text-amber border border-amber/40",
        signature: "bg-[rgba(255,140,66,0.15)] text-[#FF9F55] border border-[rgba(255,140,66,0.4)]",
        tasting: "bg-[rgba(220,180,255,0.12)] text-[#D4A8FF] border border-[rgba(200,140,255,0.4)]",
        feature: "bg-[rgba(168,200,255,0.12)] text-sky border border-[rgba(168,200,255,0.35)]",
        reserved: "bg-[rgba(255,210,100,0.1)] text-gold border border-[rgba(255,210,100,0.35)]",
      },
    },
    defaultVariants: {
      variant: "cuisine",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
