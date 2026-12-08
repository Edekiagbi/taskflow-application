import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-sm hover:bg-[#5d55c9] active:bg-[#5149bb]",
        outline:
          "border border-border bg-white text-foreground hover:bg-[#f6f6f7] active:bg-[#f1f1f3]",
        ghost:
          "text-[#5c5f66] hover:bg-[#f5f5f6] hover:text-foreground active:bg-[#efeff1]",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[#ebebed] active:bg-[#e5e5e8]",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-7 px-2.5 text-[11px]",
        sm: "h-6 px-2 text-[10px]",
        xs: "h-5 px-1.5 text-[9px]",
        icon: "h-6 w-6",
        "icon-sm": "h-5 w-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
