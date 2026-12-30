import * as React from "react";
import { CircleAlert } from "lucide-react";

import { cn } from "@/lib/utils";

export function SetupSection({
  step,
  title,
  description,
  action,
  children,
  id,
  className,
}: {
  step: number;
  title: string;
  description: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <section id={id} className={cn("scroll-mt-24 p-5 sm:p-6 lg:p-7", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="font-display mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-sky text-sm font-bold text-espresso"
          >
            {step}
          </span>
          <div>
            <h2 className="font-display text-[1.2rem] leading-tight font-semibold tracking-[-0.025em] text-foreground">
              {title}
            </h2>
            <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>

      <div className="mt-4 sm:mt-5">{children}</div>
    </section>
  );
}

export function FieldError({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="alert"
      className="mt-2.5 flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.06] px-3 py-2.5 text-[0.8125rem] leading-relaxed text-destructive"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
