"use client";

import * as React from "react";
import {
  Check,
  CircleAlert,
  Download,
  Eye,
  Loader2,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { OverlayZipState } from "@/features/logo-overlay/hooks/use-logo-overlay-workspace";
import { getOverlayFormat } from "@/lib/logo-overlay/config";
import { formatBytes, formatCount, padIndex } from "@/lib/utils";
import type {
  GeneratedOverlay,
  OverlayExportFormat,
} from "@/types/logo-overlay";

const PAGE_SIZE = 24;

interface OverlayResultsPanelProps {
  results: GeneratedOverlay[];
  format: OverlayExportFormat;
  zipState: OverlayZipState;
  onDownloadSingle: (result: GeneratedOverlay) => void;
  onDownloadZip: () => void;
  onClearResults: () => void;
}

interface PreviewState {
  result: GeneratedOverlay;
  url: string;
}

export function OverlayResultsPanel({
  results,
  format,
  zipState,
  onDownloadSingle,
  onDownloadZip,
  onClearResults,
}: OverlayResultsPanelProps) {
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);
  const [preview, setPreview] = React.useState<PreviewState | null>(null);
  const previewUrlRef = React.useRef<string | null>(null);

  // Release any open preview URL if the panel unmounts while the dialog is open.
  React.useEffect(
    () => () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    },
    [],
  );

  if (results.length === 0) return null;

  const isPackaging = zipState.status === "packaging";
  const formatOption = getOverlayFormat(format);
  const formatLabel = formatOption.label;
  const successful = results.filter((result) => Boolean(result.blob));
  const failed = results.filter((result) => result.error || !result.blob);
  const totalBytes = successful.reduce((sum, result) => sum + (result.size ?? 0), 0);
  const gridWidth = Math.max(results.length, 1);
  const visibleResults = results.slice(0, visibleCount);

  const summary =
    successful.length === 0
      ? "No photos were produced in this run."
      : `${formatCount(successful.length)} ${successful.length === 1 ? "photo" : "photos"} ready. ${formatBytes(totalBytes)} total.`;

  const openPreview = (result: GeneratedOverlay) => {
    if (!result.blob) return;
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const url = URL.createObjectURL(result.blob);
    previewUrlRef.current = url;
    setPreview({ result, url });
  };

  const closePreview = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreview(null);
  };

  return (
    <section
      id="overlay-downloads"
      aria-labelledby="overlay-downloads-heading"
      className="scroll-mt-24"
    >
      <div className="rounded-[28px] border border-border bg-card p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-[38rem]">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sky text-espresso">
                <Check className="size-5" strokeWidth={2.75} aria-hidden="true" />
              </span>
              <h2
                id="overlay-downloads-heading"
                className="font-display text-[1.75rem] leading-tight font-bold tracking-[-0.035em] sm:text-[2.1rem]"
              >
                Ready to download
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
              {summary} Take photos one at a time, or grab the whole set in a single
              ZIP.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              size="lg"
              onClick={onDownloadZip}
              disabled={isPackaging || successful.length === 0}
              aria-label={
                isPackaging
                  ? "Packaging ZIP archive"
                  : `Download all ${formatCount(successful.length)} photos as a ZIP`
              }
            >
              {isPackaging ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Packaging {Math.round(zipState.percent)}%
                </>
              ) : (
                <>
                  <Download className="size-4" aria-hidden="true" />
                  Download ZIP
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={onClearResults}
              disabled={isPackaging}
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Clear results
            </Button>
          </div>
        </div>

        {zipState.status === "error" && zipState.error ? (
          <p
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.06] px-3.5 py-2.5 text-sm leading-relaxed text-destructive"
          >
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{zipState.error}</span>
          </p>
        ) : null}

        {failed.length > 0 ? (
          <p className="mt-4 flex items-start gap-2 rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-sm leading-relaxed text-muted-foreground">
            <CircleAlert
              className="mt-0.5 size-4 shrink-0 text-[#8f4f12] dark:text-[#f2c98f]"
              aria-hidden="true"
            />
            <span>
              {formatCount(failed.length)}{" "}
              {failed.length === 1 ? "photo couldn’t" : "photos couldn’t"} be processed
              and {failed.length === 1 ? "was" : "were"} skipped. Check that the
              original files open correctly, then try again.
            </span>
          </p>
        ) : null}

        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-background/40">
          <div className="hidden items-center gap-3 border-b border-border bg-secondary/40 px-5 py-2.5 text-xs font-medium text-muted-foreground md:grid md:grid-cols-[3rem_minmax(0,1fr)_auto_2.5rem]">
            <span aria-hidden="true" />
            <span>Photo</span>
            <span className="text-right">File</span>
            <span className="sr-only">Preview</span>
          </div>

          <ul className="divide-y divide-border">
            {visibleResults.map((result) => {
              const hasFile = Boolean(result.blob);
              return (
                <li
                  key={result.id}
                  className="grid grid-cols-[minmax(0,1fr)_2.5rem] items-center gap-x-3 gap-y-2.5 px-4 py-3.5 transition-colors hover:bg-secondary/25 sm:px-5 md:grid-cols-[3rem_minmax(0,1fr)_auto_2.5rem] md:gap-y-0"
                >
                  <span className="hidden text-xs font-medium text-muted-foreground tabular-nums md:col-start-1 md:row-start-1 md:block">
                    {padIndex(result.index, gridWidth)}
                  </span>

                  <div className="col-start-1 row-start-1 min-w-0 md:col-start-2">
                    <p
                      className="truncate text-sm font-semibold text-foreground"
                      title={result.sourceName}
                    >
                      {result.sourceName}
                    </p>
                    <p
                      className="mt-0.5 truncate text-xs text-muted-foreground"
                      title={result.outputName}
                    >
                      {hasFile
                        ? `${result.outputName}, ${formatBytes(result.size ?? 0)}`
                        : `Photo ${formatCount(result.index)}, not processed`}
                    </p>
                  </div>

                  <div className="col-span-2 col-start-1 row-start-2 flex flex-wrap items-center gap-2 md:col-span-1 md:col-start-3 md:row-start-1 md:justify-end">
                    {hasFile ? (
                      <button
                        type="button"
                        onClick={() => onDownloadSingle(result)}
                        disabled={isPackaging}
                        title={`${result.outputName} (${formatBytes(result.size ?? 0)})`}
                        aria-label={`Download ${result.sourceName} as ${formatLabel}, ${formatBytes(result.size ?? 0)}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Download
                          className="size-3.5 text-muted-foreground"
                          aria-hidden="true"
                        />
                        {formatLabel}
                        <span className="hidden font-normal text-muted-foreground tabular-nums sm:inline">
                          {formatBytes(result.size ?? 0, 0)}
                        </span>
                      </button>
                    ) : (
                      <span className="text-xs leading-relaxed text-destructive">
                        {result.error ?? "Couldn't process this photo."}
                      </span>
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="col-start-2 row-start-1 justify-self-end self-center rounded-full text-muted-foreground hover:text-foreground md:col-start-4"
                    onClick={() => openPreview(result)}
                    disabled={!hasFile}
                    aria-label={`Open larger preview for ${result.sourceName}`}
                    title="Open preview"
                  >
                    <Eye className="size-4" aria-hidden="true" />
                  </Button>
                </li>
              );
            })}
          </ul>

          {results.length > PAGE_SIZE ? (
            <div className="flex flex-col items-center gap-3 border-t border-border bg-secondary/20 px-4 py-4 sm:flex-row sm:justify-between sm:px-5">
              <p className="text-xs text-muted-foreground tabular-nums">
                Showing {formatCount(visibleResults.length)} of{" "}
                {formatCount(results.length)} photos
              </p>
              {visibleCount < results.length ? (
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  >
                    Show {Math.min(PAGE_SIZE, results.length - visibleCount)} more
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setVisibleCount(results.length)}
                  >
                    Show all
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setVisibleCount(PAGE_SIZE)}
                >
                  Collapse list
                </Button>
              )}
            </div>
          ) : null}
        </div>
      </div>

      <Dialog
        open={Boolean(preview)}
        onOpenChange={(open) => {
          if (!open) closePreview();
        }}
      >
        <DialogContent className="max-w-3xl">
          {preview ? (
            <>
              <DialogHeader>
                <DialogTitle className="truncate pr-2">
                  {preview.result.sourceName}
                </DialogTitle>
                <DialogDescription>
                  Photo {formatCount(preview.result.index)}. This preview matches the
                  saved {formatLabel} file.
                </DialogDescription>
              </DialogHeader>

              <div className="bg-dot-grid flex items-center justify-center rounded-2xl border border-border bg-secondary/40 p-4 sm:p-6">
                {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
                <img
                  src={preview.url}
                  alt={`Logo overlay result for ${preview.result.sourceName}`}
                  className="block max-h-[58dvh] w-auto max-w-full rounded-[3px] bg-white object-contain shadow-[0_22px_45px_-22px_rgba(68,41,28,0.45)] ring-1 ring-black/10"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onDownloadSingle(preview.result)}
                  title={preview.result.outputName}
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  Download {formatLabel}
                  <span className="font-normal text-muted-foreground">
                    {formatBytes(preview.result.size ?? 0)}
                  </span>
                </Button>
                <span className="truncate text-xs text-muted-foreground">
                  {preview.result.outputName}
                </span>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
