"use client";

import * as React from "react";
import { Check, CircleAlert, Info, Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EXPORT_FORMATS } from "@/lib/invitation/config";
import type { GenerateProgress } from "@/lib/image/generate-invitations";
import { cn, formatCount } from "@/lib/utils";
import type { ExportFormat } from "@/types/invitation";

interface GeneratePanelProps {
  formats: ExportFormat[];
  onToggleFormat: (format: ExportFormat) => void;
  guestCount: number;
  hasTemplate: boolean;
  hasResults: boolean;
  canGenerate: boolean;
  isGenerating: boolean;
  isCancelling: boolean;
  isPackaging: boolean;
  progress: GenerateProgress | null;
  staleNotice: boolean;
  runMessage: string | null;
  onGenerate: () => void;
  onCancel: () => void;
}

export function GeneratePanel({
  formats,
  onToggleFormat,
  guestCount,
  hasTemplate,
  hasResults,
  canGenerate,
  isGenerating,
  isCancelling,
  isPackaging,
  progress,
  staleNotice,
  runMessage,
  onGenerate,
  onCancel,
}: GeneratePanelProps) {
  const locked = isGenerating || isPackaging;
  const totalFiles = guestCount * formats.length;
  const done = progress?.done ?? 0;
  const total = progress?.total ?? guestCount;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  const missingInputs = !hasTemplate || guestCount === 0;

  return (
    <section
      id="generate"
      aria-labelledby="generate-heading"
      className="scroll-mt-24 rounded-[28px] border border-border bg-card p-4 sm:p-5"
    >
      <div>
        <h2
          id="generate-heading"
          className="font-display text-[1.2rem] leading-tight font-semibold tracking-[-0.025em]"
        >
          Generate the batch
        </h2>
        <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted-foreground">
          Pick your file formats. Each guest gets one file per format.
        </p>
      </div>

      <div
        className="mt-4 grid grid-cols-3 gap-2"
        role="group"
        aria-label="Export formats"
      >
        {EXPORT_FORMATS.map((option) => {
          const active = formats.includes(option.id);
          const isOnlyFormat = active && formats.length === 1;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              disabled={locked}
              title={
                isOnlyFormat
                  ? "Keep at least one format selected"
                  : active
                    ? `Remove ${option.label}`
                    : `Add ${option.label}`
              }
              onClick={() => onToggleFormat(option.id)}
              className={cn(
                "relative rounded-2xl border px-2.5 py-2.5 text-left transition-colors duration-200 sm:px-3.5 sm:py-3",
                active
                  ? "border-primary bg-secondary"
                  : "border-border bg-background/50 hover:border-primary/40 hover:bg-secondary/40",
                locked && "cursor-not-allowed opacity-60",
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="font-display text-[1.05rem] leading-none font-bold tracking-[-0.02em]">
                  {option.label}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-card text-transparent",
                  )}
                >
                  <Check className="size-3" strokeWidth={3} />
                </span>
              </span>
              <span className="mt-1.5 hidden text-[0.6875rem] leading-snug text-muted-foreground min-[380px]:block">
                {option.summary}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted-foreground" aria-live="polite">
        {guestCount > 0
          ? `${formatCount(guestCount)} ${guestCount === 1 ? "guest" : "guests"}, ${formats.length} ${formats.length === 1 ? "file" : "files"} each: ${formatCount(totalFiles)} ${totalFiles === 1 ? "file" : "files"} in total.`
          : "Add a guest list to see how many files your batch will contain."}
      </p>

      {staleNotice ? (
        <p
          role="status"
          className="mt-3.5 flex items-start gap-2 rounded-xl bg-secondary/70 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground"
        >
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>
            Settings changed, so earlier downloads were cleared. Generate again to
            refresh them.
          </span>
        </p>
      ) : null}

      {runMessage && !isGenerating ? (
        <p
          role="status"
          className="mt-3.5 flex items-start gap-2 rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-xs leading-relaxed text-foreground"
        >
          <CircleAlert
            className="mt-0.5 size-3.5 shrink-0 text-[#8f4f12] dark:text-[#f2c98f]"
            aria-hidden="true"
          />
          <span>{runMessage}</span>
        </p>
      ) : null}

      {isGenerating ? (
        <div className="mt-4 rounded-2xl border border-border bg-background/60 p-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-semibold text-foreground" role="status">
              {done === 0 ? "Warming up the press" : `Personalizing ${formatCount(done)} of ${formatCount(total)}`}
            </p>
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {percent}%
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {isCancelling
              ? "Stopping after the current guest…"
              : progress?.currentName
                ? `Now setting ${progress.currentName}`
                : "Preparing your template…"}
          </p>

          <div
            className="mt-3 h-2 w-full overflow-hidden rounded-full bg-input/60 dark:bg-secondary"
            role="progressbar"
            aria-label="Generating invitations"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={done}
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-200 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            onClick={onCancel}
            disabled={isCancelling}
          >
            {isCancelling ? (
              <>
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                Stopping…
              </>
            ) : (
              "Cancel"
            )}
          </Button>
        </div>
      ) : (
        <>
          <Button
            type="button"
            size="lg"
            variant={hasResults ? "outline" : "default"}
            className="mt-4 w-full"
            onClick={onGenerate}
            disabled={!canGenerate || locked}
          >
            {hasResults ? null : <Sparkles className="size-4" aria-hidden="true" />}
            {hasResults
              ? "Generate again"
              : guestCount > 0
                ? `Generate ${formatCount(guestCount)} ${guestCount === 1 ? "invitation" : "invitations"}`
                : "Generate invitations"}
          </Button>

          {missingInputs ? (
            <p className="mt-2.5 text-center text-xs leading-relaxed text-muted-foreground">
              {!hasTemplate && guestCount === 0
                ? "Add a template and a guest list to start."
                : !hasTemplate
                  ? "Add a template in step 1 to start."
                  : "Add a guest list in step 2 to start."}
            </p>
          ) : isPackaging ? (
            <p className="mt-2.5 text-center text-xs leading-relaxed text-muted-foreground">
              Your ZIP is being packaged. You can generate again when it finishes.
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}
