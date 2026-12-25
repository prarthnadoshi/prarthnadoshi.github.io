import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 btn rounded-md text-[1.0625rem] font-semibold leading-tight disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-[1.125rem] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "btn-solid",
        outline: "btn-line",
        ghost: "text-ink hover:bg-bench",
        // On the studio wall and on other dark ground.
        light: "btn-light",
        glass: "btn-glass",
      },
      size: {
        default: "min-h-[3rem] px-3.5 py-2 sm:px-5",
        small: "min-h-[2.5rem] px-3.5 py-1.5 text-[1rem]",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
});
Button.displayName = "Button";

/** Quiet square buttons for icons: the header controls and the dialog close buttons. */
const iconButtonClass = "inline-flex h-11 w-11 items-center justify-center rounded-md text-quiet transition-colors hover:bg-bench hover:text-ink";

export { Button, buttonVariants, iconButtonClass };
