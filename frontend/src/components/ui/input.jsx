import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-7 w-full rounded-md border border-input bg-white px-2 text-[10.5px] text-foreground shadow-[0_1px_1px_rgba(0,0,0,0.02)] transition-colors duration-150 file:border-0 file:bg-transparent file:text-[10px] file:font-medium placeholder:text-muted-foreground/80 hover:border-[#d8d9dd] focus-visible:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };
