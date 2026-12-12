import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap font-label transition-colors duration-state-change disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "rounded-full bg-primary text-on-primary hover:bg-primary-hover",
        outline: "rounded-full border border-on-surface bg-transparent text-on-surface hover:bg-surface-container",
        ghost: "text-on-surface hover:text-primary",
        destructive: "rounded-full bg-error text-on-error hover:opacity-90",
      },
      size: {
        default: "px-5 py-2.5 text-label-md",
        lg: "px-7 py-3 text-label-lg",
        sm: "px-3.5 py-1.5 text-label-md",
        icon: "h-10 w-10 rounded-full border border-on-surface",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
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
