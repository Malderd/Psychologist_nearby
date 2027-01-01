import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "light" | "outline" | "ghost" | "glass";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold tracking-[0.01em] transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50 hover:-translate-y-0.5 active:translate-y-0";

const variants: Record<Variant, string> = {
  primary: "btn-primary hover:brightness-110",
  light: "btn-light hover:brightness-105",
  glass: "btn-glass hover:border-accent-soft/60 hover:bg-primary-foreground/10",
  outline:
    "border border-foreground/20 text-foreground hover:border-foreground/50 hover:bg-foreground/5",
  ghost:
    "px-0 py-0 text-current underline-offset-[6px] hover:underline hover:translate-y-0",
};

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: Variant;
  className?: string;
  children: ReactNode;
};

export function ButtonLink({
  variant = "primary",
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={cn(base, variants[variant], className)} {...props}>
      {children}
    </Link>
  );
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  className?: string;
};

export function Button({
  variant = "primary",
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(base, variants[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
}

export const inputClass =
  "w-full rounded-2xl border border-border bg-paper px-4 py-3 text-sm text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] transition-colors placeholder:text-muted-foreground/60 focus:border-accent focus:outline-none";

export const labelClass =
  "text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground";
