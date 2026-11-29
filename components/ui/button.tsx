import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-[color,background-color,border-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:opacity-90",
        signal: "bg-brand-bright font-bold text-ink hover:opacity-90",
        outline: "border border-foreground/20 text-foreground hover:bg-muted",
        ghost: "text-foreground hover:bg-muted",
        // App web (handoff de design). Cores fixas: o app não tem tema escuro.
        ink: "bg-ink font-bold text-paper hover:bg-tone-1 active:scale-[0.98] disabled:bg-tone-5 disabled:opacity-100",
        accent: "bg-teal-bright font-bold text-ink active:scale-[0.97]",
        "outline-dark": "border border-night-4 font-bold text-paper hover:bg-night-2",
        light: "border border-line-strong bg-white font-bold text-ink hover:bg-paper",
        text: "font-semibold text-tone-2 hover:text-ink",
      },
      size: {
        sm: "h-10 px-5 text-[15px]",
        default: "h-12 px-6 text-base",
        lg: "h-[54px] px-[26px] text-base",
        block: "h-[52px] w-full px-6 text-base",
        "app-sm": "h-11 px-4 text-sm",
        app: "h-[54px] px-7 text-[15px]",
        "app-lg": "h-[60px] px-[22px] text-base",
        "app-block": "h-[54px] w-full px-6 text-base",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
});
Button.displayName = "Button";

export { Button, buttonVariants };
