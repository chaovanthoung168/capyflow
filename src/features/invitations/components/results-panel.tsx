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
import { ResultPreviewDialog } from "@/features/invitations/components/result-preview-dialog";
import type { ZipState } from "@/features/invitations/hooks/use-invitation-workspace";
import { getExportFormat } from "@/lib/invitation/config";
import { formatBytes, formatCount, padIndex } from "@/lib/utils";
import type {
  GeneratedFile,
  GeneratedInvitation,
  GuestStyleMap,
  InvitationTextStyle,
  TemplateAsset,
} from "@/types/invitation";

const PAGE_SIZE = 24;

interface ResultsPanelProps {
  results: GeneratedInvitation[];
  totalGuests: number;
  template: TemplateAsset | null;
  style: InvitationTextStyle;
  guestStyles: GuestStyleMap;
  zipState: ZipState;
  disabled: boolean;
  onDownloadFile: (result: GeneratedInvitation, file: GeneratedFile) => void;
  onDownloadZip: () => void;
  onClearResults: () => void;
}

export function ResultsPanel({
  results,
  totalGuests,
  template,
  style,
  guestStyles,
  zipState,
  disabled,
  onDownloadFile,
  onDownloadZip,
  onClearResults,
}: ResultsPanelProps) {
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);
  const [previewResult, setPreviewResult] = React.useState<GeneratedInvitation | null>(
    null,
  );

  if (results.length === 0) return null;

  const isPackaging = zipState.status === "packaging";
  const successful = results.filter((result) => result.files.length > 0);
  const failed = results.filter((result) => Boolean(result.error) || result.files.length === 0);
  const allFiles = results.flatMap((result) => result.files);
  const totalBytes = allFiles.reduce((sum, file) => sum + file.size, 0);
  const gridWidth = Math.max(results.length, 1);
  const visibleResults = results.slice(0, visibleCount);
  const partial = successful.length < totalGuests;

  const summary =
    successful.length === 0
      ? "No files were produced in this run."
      : partial
        ? `${formatCount(successful.length)} of ${formatCount(totalGuests)} guests generated. ${formatCount(allFiles.length)} ${allFiles.length === 1 ? "file" : "files"}, ${formatBytes(totalBytes)} total.`
        : `${formatCount(successful.length)} ${successful.length === 1 ? "invitation" : "invitations"} ready. ${formatCount(allFiles.length)} ${allFiles.length === 1 ? "file" : "files"}, ${formatBytes(totalBytes)} total.`;

  return (
    <section id="downloads" aria-labelledby="downloads-heading" className="scroll-mt-24">
      <div className="rounded-[28px] border border-border bg-card p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-[38rem]">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sky text-espresso">
                <Check className="size-5" strokeWidth={2.75} aria-hidden="true" />
              </span>
              <h2
                id="downloads-heading"
                className="font-display text-[1.75rem] leading-tight font-bold tracking-[-0.035em] sm:text-[2.1rem]"
              >
                Ready to download
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
              {summary} Take files one at a time, or grab the whole set in a single ZIP.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              size="lg"
              onClick={onDownloadZip}
              disabled={isPackaging || allFiles.length === 0}
              aria-label={
                isPackaging
                  ? "Packaging ZIP archive"
                  : `Download all ${formatCount(allFiles.length)} files as a ZIP`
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
              disabled={isPackaging || disabled}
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
              {failed.length === 1 ? "guest couldn’t" : "guests couldn’t"} be rendered
              and {failed.length === 1 ? "was" : "were"} left out. Try generating
              again, or use a smaller image template.
            </span>
          </p>
        ) : null}

        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-background/40">
          <div className="hidden items-center gap-3 border-b border-border bg-secondary/40 px-5 py-2.5 text-xs font-medium text-muted-foreground md:grid md:grid-cols-[3rem_minmax(0,1fr)_auto_2.5rem]">
            <span aria-hidden="true" />
            <span>Guest</span>
            <span className="text-right">Files</span>
            <span className="sr-only">Preview</span>
          </div>

          <ul className="divide-y divide-border">
            {visibleResults.map((result) => {
              const hasFiles = result.files.length > 0;
              return (
                <li
                  key={result.id}
                  className="grid grid-cols-[minmax(0,1fr)_2.5rem] items-center gap-x-3 gap-y-2.5 px-4 py-3.5 transition-colors hover:bg-secondary/25 sm:px-5 md:grid-cols-[3rem_minmax(0,1fr)_auto_2.5rem] md:gap-y-0"
                >
                  <span className="hidden text-xs font-medium text-muted-foreground tabular-nums md:col-start-1 md:row-start-1 md:block">
                    {padIndex(result.index, gridWidth)}
                  </span>

                  <div className="col-start-1 row-start-1 min-w-0 md:col-start-2">
                    <p className="truncate text-sm font-semibold text-foreground" title={result.guestName}>
                      {result.guestName}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground md:hidden">
                      Guest {formatCount(result.index)},{" "}
                      {hasFiles
                        ? `${result.files.length} ${result.files.length === 1 ? "file" : "files"}`
                        : "not rendered"}
                    </p>
                  </div>

                  <div className="col-span-2 col-start-1 row-start-2 flex flex-wrap items-center gap-2 md:col-span-1 md:col-start-3 md:row-start-1 md:justify-end">
                    {hasFiles ? (
                      result.files.map((file) => {
                        const format = getExportFormat(file.format);
                        return (
                          <button
                            key={file.format}
                            type="button"
                            onClick={() => onDownloadFile(result, file)}
                            disabled={isPackaging}
                            title={`${file.fileName} (${formatBytes(file.size)})`}
                            aria-label={`Download ${result.guestName} as ${format.label}, ${formatBytes(file.size)}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Download className="size-3.5 text-muted-foreground" aria-hidden="true" />
                            {format.label}
                            <span className="hidden font-normal text-muted-foreground tabular-nums sm:inline">
                              {formatBytes(file.size, 0)}
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <span className="text-xs leading-relaxed text-destructive">
                        {result.error ?? "Couldn't render this invitation."}
                      </span>
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="col-start-2 row-start-1 justify-self-end self-center rounded-full text-muted-foreground hover:text-foreground md:col-start-4"
                    onClick={() => setPreviewResult(result)}
                    disabled={!template || !hasFiles}
                    aria-label={`Open larger preview for ${result.guestName}`}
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
                Showing {formatCount(visibleResults.length)} of {formatCount(results.length)} guests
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

      <ResultPreviewDialog
        result={previewResult}
        template={template}
        style={style}
        guestStyles={guestStyles}
        onOpenChange={(open) => {
          if (!open) setPreviewResult(null);
        }}
        onDownloadFile={onDownloadFile}
      />
    </section>
  );
}
