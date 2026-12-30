"use client";

import * as React from "react";
import { Check, CircleAlert, Info, Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { OverlayProgress } from "@/lib/image/generate-logo-overlay";
import { OVERLAY_FORMATS, getOverlayFormat } from "@/lib/logo-overlay/config";
import { cn, formatCount } from "@/lib/utils";
import type { OverlayExportFormat } from "@/types/logo-overlay";

interface OverlayGeneratePanelProps {
  format: OverlayExportFormat;
  onFormatChange: (format: OverlayExportFormat) => void;
  photoCount: number;
  hasLogo: boolean;
  hasResults: boolean;
  canGenerate: boolean;
  isGenerating: boolean;
  isCancelling: boolean;
  isPackaging: boolean;
  progress: OverlayProgress | null;
  staleNotice: boolean;
  runMessage: string | null;
  onGenerate: () => void;
  onCancel: () => void;
}

export function OverlayGeneratePanel({
  format,
  onFormatChange,
  photoCount,
  hasLogo,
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
}: OverlayGeneratePanelProps) {
  const locked = isGenerating || isPackaging;
  const done = progress?.done ?? 0;
  const total = progress?.total ?? photoCount;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  const selectedFormat = getOverlayFormat(format);
  const missingInputs = photoCount === 0 || !hasLogo;

  return (
    <section
      id="overlay-generate"
      aria-labelledby="overlay-generate-heading"
      className="scroll-mt-24 rounded-[28px] border border-border bg-card p-4 sm:p-5"
    >
      <div>
        <h2
          id="overlay-generate-heading"
          className="font-display text-[1.2rem] leading-tight font-semibold tracking-[-0.025em]"
        >
          Process the batch
        </h2>
        <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted-foreground">
          Pick an export format. Every photo is saved with the logo stamped on.
        </p>
      </div>

      <div
        className="mt-4 grid grid-cols-2 gap-2"
        role="group"
        aria-label="Export format"
      >
        {OVERLAY_FORMATS.map((option) => {
          const active = format === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              disabled={locked}
              title={active ? `${option.label} selected` : `Export as ${option.label}`}
              onClick={() => onFormatChange(option.id)}
              className={cn(
                "relative rounded-2xl border px-3 py-2.5 text-left transition-colors duration-200 sm:px-3.5 sm:py-3",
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
              <span className="mt-1.5 block text-[0.6875rem] leading-snug text-muted-foreground">
                {option.summary}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted-foreground" aria-live="polite">
        {photoCount > 0
          ? `${formatCount(photoCount)} ${photoCount === 1 ? "photo" : "photos"} will be saved as ${selectedFormat.label}.`
          : "Add photos and a logo to see what this batch will produce."}
      </p>

      {staleNotice ? (
        <p
          role="status"
          className="mt-3.5 flex items-start gap-2 rounded-xl bg-secondary/70 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground"
        >
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>
            Settings changed, so earlier downloads were cleared. Process the photos
            again to refresh them.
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
              {done === 0
                ? "Preparing your photos"
                : `Placing logo on ${formatCount(done)} of ${formatCount(total)}`}
            </p>
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {percent}%
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {isCancelling
              ? "Stopping after the current photo…"
              : progress?.currentName
                ? `Now processing ${progress.currentName}`
                : "Getting the first photo ready…"}
          </p>

          <div
            className="mt-3 h-2 w-full overflow-hidden rounded-full bg-input/60 dark:bg-secondary"
            role="progressbar"
            aria-label="Processing photos"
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
              ? "Apply logo again"
              : photoCount > 0
                ? `Apply logo to ${formatCount(photoCount)} ${photoCount === 1 ? "photo" : "photos"}`
                : "Apply logo to photos"}
          </Button>

          {missingInputs ? (
            <p className="mt-2.5 text-center text-xs leading-relaxed text-muted-foreground">
              {photoCount === 0 && !hasLogo
                ? "Add photos and a logo to start."
                : photoCount === 0
                  ? "Add photos in step 1 to start."
                  : "Add a logo in step 2 to start."}
            </p>
          ) : isPackaging ? (
            <p className="mt-2.5 text-center text-xs leading-relaxed text-muted-foreground">
              Your ZIP is being packaged. You can process again when it finishes.
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}
