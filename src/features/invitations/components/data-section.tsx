"use client";

import * as React from "react";
import { CircleAlert, FileSpreadsheet, Loader2 } from "lucide-react";

import { FileDropzone } from "@/components/uploader/file-dropzone";
import { UploadedFileCard } from "@/components/uploader/uploaded-file-card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { FieldError, SetupSection } from "@/features/invitations/components/setup-section";
import { MAX_SPREADSHEET_BYTES, SPREADSHEET_ACCEPT } from "@/lib/excel/parse-spreadsheet";
import { MAX_DATA_ROWS } from "@/lib/excel/sheet";
import { formatBytes, formatCount } from "@/lib/utils";
import type { DerivedSheet, RawSheet } from "@/types/spreadsheet";

interface DataSectionProps {
  rawSheet: RawSheet | null;
  derived: DerivedSheet | null;
  columnIndex: number | null;
  hasHeader: boolean;
  guests: string[];
  loading: boolean;
  pendingFileName: string | null;
  error: string | null;
  disabled: boolean;
  onFile: (file: File) => void;
  onRemove: () => void;
  onHasHeaderChange: (value: boolean) => void;
  onColumnChange: (index: number) => void;
}

export function DataSection({
  rawSheet,
  derived,
  columnIndex,
  hasHeader,
  guests,
  loading,
  pendingFileName,
  error,
  disabled,
  onFile,
  onRemove,
  onHasHeaderChange,
  onColumnChange,
}: DataSectionProps) {
  const replaceInputRef = React.useRef<HTMLInputElement>(null);
  const maxMb = Math.round(MAX_SPREADSHEET_BYTES / (1024 * 1024));

  const handleReplaceChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onFile(file);
  };

  return (
    <SetupSection
      step={2}
      title="Add your guest list"
      description="A spreadsheet with one guest per row. We'll find the names column for you."
    >
      {rawSheet ? (
        <>
          <UploadedFileCard
            title={rawSheet.fileName}
            meta={`${formatCount(rawSheet.originalRowCount)} rows · ${formatBytes(rawSheet.fileSize)}`}
            leading={
              <span className="flex size-full items-center justify-center bg-secondary text-primary">
                <FileSpreadsheet className="size-5" aria-hidden="true" />
              </span>
            }
            note={
              rawSheet.truncated
                ? `Large file: the first ${formatCount(MAX_DATA_ROWS)} rows were read so the browser stays responsive.`
                : undefined
            }
            onReplace={() => replaceInputRef.current?.click()}
            onRemove={onRemove}
            disabled={disabled || loading}
          />
          <input
            ref={replaceInputRef}
            type="file"
            accept={SPREADSHEET_ACCEPT}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleReplaceChange}
          />
          {loading ? (
            <p className="mt-2.5 flex items-center gap-2 text-xs text-muted-foreground" role="status">
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              Reading {pendingFileName ?? "the new guest list"}…
            </p>
          ) : null}
        </>
      ) : loading ? (
        <div
          className="flex items-center gap-3 rounded-2xl border border-dashed border-input bg-secondary/35 px-3.5 py-3.5 sm:gap-4 sm:px-4 sm:py-4"
          role="status"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sky text-espresso">
            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-foreground">
              Reading {pendingFileName ?? "your guest list"}…
            </span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              Looking for sheets, columns, and names.
            </span>
          </span>
        </div>
      ) : (
        <FileDropzone
          id="guest-list-upload"
          accept={SPREADSHEET_ACCEPT}
          title="Drop your guest list"
          description={`XLSX or CSV, up to ${maxMb} MB. One guest per row.`}
          icon={<FileSpreadsheet className="size-5" />}
          onFile={onFile}
          disabled={disabled}
        />
      )}

      {error ? <FieldError>{error}</FieldError> : null}

      {rawSheet && derived ? (
        <div className="mt-4 space-y-3.5">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <Label
                htmlFor="name-column-trigger"
                className="text-[0.8125rem] font-medium text-foreground"
              >
                Name column
              </Label>
              <span className="text-xs text-muted-foreground tabular-nums">
                {formatCount(guests.length)} valid {guests.length === 1 ? "name" : "names"}
              </span>
            </div>
            <Select
              value={columnIndex != null ? String(columnIndex) : undefined}
              onValueChange={(value) => onColumnChange(Number(value))}
              disabled={disabled || derived.columns.length === 0}
            >
              <SelectTrigger id="name-column-trigger" aria-label="Name column">
                <SelectValue placeholder="Choose a column" />
              </SelectTrigger>
              <SelectContent>
                {derived.columns.map((column) => (
                  <SelectItem key={column.index} value={String(column.index)}>
                    {column.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 px-3.5 py-2.5">
            <Label
              htmlFor="first-row-header"
              className="text-[0.8125rem] font-medium text-muted-foreground"
            >
              First row contains column names
            </Label>
            <Switch
              id="first-row-header"
              checked={hasHeader}
              onCheckedChange={onHasHeaderChange}
              disabled={disabled}
            />
          </div>

          <div className="rounded-2xl border border-border bg-background/60 p-3.5">
            {guests.length > 0 ? (
              <>
                <p className="text-xs font-semibold text-foreground">First names in this column</p>
                <ol className="mt-2.5 space-y-1.5">
                  {guests.slice(0, 3).map((name, index) => (
                    <li key={`${index}-${name}`} className="flex items-center gap-2.5 text-sm">
                      <span className="w-4 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
                        {index + 1}
                      </span>
                      <span className="truncate font-medium text-foreground">{name}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                  {guests.length > 3
                    ? `And ${formatCount(guests.length - 3)} more, in the order they appear in your file.`
                    : "Every valid name in this column is ready to personalize."}
                </p>
              </>
            ) : (
              <div className="flex items-start gap-2.5 text-[0.8125rem] leading-relaxed text-muted-foreground">
                <CircleAlert
                  className="mt-0.5 size-4 shrink-0 text-[#8f4f12] dark:text-[#f2c98f]"
                  aria-hidden="true"
                />
                <span>
                  No names in this column yet. Pick another column, or check whether the
                  first row really holds your column names.
                </span>
              </div>
            )}
          </div>

          {derived.totalRows > guests.length && guests.length > 0 ? (
            <p className="text-xs leading-relaxed text-muted-foreground">
              {formatCount(derived.totalRows - guests.length)} row
              {derived.totalRows - guests.length === 1 ? " has" : "s have"} an empty cell in
              this column and will be skipped.
            </p>
          ) : null}
        </div>
      ) : null}
    </SetupSection>
  );
}
