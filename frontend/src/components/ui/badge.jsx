import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-1.5 py-0 text-[9px] font-medium leading-[16px] transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "border-border bg-white text-[#5c5f66]",
        soft: "border-[#e8e6fb] bg-[#f3f1fd] text-[#5b54b8]",
        success: "border-[#c9f0d4] bg-[#eefaf1] text-[#237a3d]",
        warning: "border-[#fbe3b3] bg-[#fff7e6] text-[#8a5a00]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({ className, variant, ...props }) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
