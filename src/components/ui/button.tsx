import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...i: ClassValue[]) => twMerge(clsx(i));
const variants = cva("inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-1.5 font-medium focus-visible:ring-2 focus-visible:ring-acc disabled:opacity-40", {
  variants: { variant: { default: "bg-acc text-on border-acc", outline: "bg-panel text-ink border-line" } },
  defaultVariants: { variant: "default" },
});
type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof variants> & { asChild?: boolean };
export function Button({ className, variant, asChild, ...props }: Props) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(variants({ variant }), className)} {...props} />;
}
