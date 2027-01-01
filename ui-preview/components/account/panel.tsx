import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Panel({
  title,
  description,
  action,
  className,
  children,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "rounded-[2rem] border border-border bg-background p-6 sm:p-8",
        className,
      )}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            {title && (
              <h2 className="font-serif text-2xl leading-tight">{title}</h2>
            )}
            {description && (
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {action}
        </div>
      )}
      <div className={title ? "mt-6" : undefined}>{children}</div>
    </section>
  );
}

export function StatusChip({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "sage" | "clay";
}) {
  const tones = {
    neutral: "bg-surface text-muted-foreground",
    sage: "bg-accent-soft/35 text-primary",
    clay: "bg-clay/15 text-clay",
  } as const;

  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}
