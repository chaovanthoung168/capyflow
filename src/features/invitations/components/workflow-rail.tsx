"use client";

import * as React from "react";
import { Check, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

export interface WorkflowStep {
  number: number;
  label: string;
  href: string;
  complete: boolean;
}

export interface WorkflowRailProps {
  /** One or more steps can be active together when stages share a screen. */
  activeSteps: number[];
  steps: WorkflowStep[];
  ariaLabel?: string;
}

export function WorkflowRail({
  activeSteps,
  steps,
  ariaLabel = "Studio workflow",
}: WorkflowRailProps) {
  return (
    <nav aria-label={ariaLabel} className="rounded-2xl border border-border bg-card/75 p-2 dark:bg-card">
      <ol className="flex items-center gap-0.5 overflow-x-auto">
        {steps.map((step, index) => {
          const active = activeSteps.includes(step.number);
          const current = step.number === activeSteps[0];
          return (
            <li key={step.number} className="flex min-w-fit flex-1 items-center gap-0.5">
              <a
                href={step.href}
                aria-current={current ? "step" : undefined}
                className={cn(
                  "flex flex-1 items-center gap-2 rounded-full px-2.5 py-2 text-[0.8125rem] font-medium whitespace-nowrap transition-colors sm:px-3.5",
                  current
                    ? "bg-primary text-primary-foreground"
                    : active
                      ? "bg-secondary text-foreground"
                      : step.complete
                        ? "text-foreground hover:bg-secondary"
                        : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full text-[0.6875rem] font-bold tabular-nums transition-colors",
                    current
                      ? "bg-primary-foreground text-primary"
                      : step.complete
                        ? "bg-sky text-espresso"
                        : active
                          ? "bg-card text-foreground"
                          : "bg-secondary text-muted-foreground",
                  )}
                >
                  {step.complete ? (
                    <Check className="size-3.5" strokeWidth={3} />
                  ) : (
                    step.number
                  )}
                </span>
                <span>{step.label}</span>
              </a>
              {index < steps.length - 1 ? (
                <ChevronRight
                  className="hidden size-3.5 shrink-0 text-border sm:block"
                  aria-hidden="true"
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
