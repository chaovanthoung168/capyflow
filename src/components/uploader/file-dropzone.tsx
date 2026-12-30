"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

export interface FileDropzoneProps {
  id: string;
  accept: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  /** Single-file callback (the default). */
  onFile?: (file: File) => void;
  /** Multi-file callback used together with `multiple`. */
  onFiles?: (files: File[]) => void;
  multiple?: boolean;
  disabled?: boolean;
  busy?: boolean;
  browseLabel?: string;
}

/**
 * Reusable drag-and-drop upload target. Uses a real file input inside a label so
 * pointer, keyboard, and screen-reader users all get the same native picker.
 */
export function FileDropzone({
  id,
  accept,
  title,
  description,
  icon,
  onFile,
  onFiles,
  multiple = false,
  disabled = false,
  busy = false,
  browseLabel = "Browse",
}: FileDropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const dragDepthRef = React.useRef(0);
  const [isDragging, setIsDragging] = React.useState(false);
  const inactive = disabled || busy;

  const emitFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    if (multiple && onFiles) {
      onFiles(files);
    } else {
      const first = files[0];
      if (first) onFile?.(first);
    }
  };

  const resetDrag = React.useCallback(() => {
    dragDepthRef.current = 0;
    setIsDragging(false);
  }, []);

  const handleDragEnter = (event: React.DragEvent<HTMLLabelElement>) => {
    if (inactive || !event.dataTransfer?.types.includes("Files")) return;
    event.preventDefault();
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    if (inactive) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
  };

  const handleDragLeave = (event: React.DragEvent<HTMLLabelElement>) => {
    if (inactive) return;
    event.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    if (inactive) return;
    event.preventDefault();
    resetDrag();
    emitFiles(event.dataTransfer?.files ?? null);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    emitFiles(files);
    event.target.value = "";
  };

  return (
    <label
      htmlFor={id}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      data-dragging={isDragging ? "true" : undefined}
      className={cn(
        "group flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-dashed px-3.5 py-3.5 transition-colors duration-200 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring sm:gap-4 sm:px-4 sm:py-4",
        isDragging
          ? "border-primary bg-secondary"
          : "border-input bg-secondary/35 hover:border-primary/50 hover:bg-secondary/60",
        inactive && "pointer-events-none opacity-60",
      )}
    >
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        disabled={inactive}
        onChange={handleChange}
      />

      <span
        aria-hidden="true"
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl bg-sky text-espresso transition-transform duration-200",
          !inactive && "group-hover:-rotate-3 group-hover:scale-[1.04]",
        )}
      >
        {busy ? <Loader2 className="size-5 animate-spin" /> : icon}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-sm leading-snug font-semibold text-foreground">
          {title}
        </span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground sm:text-[0.8125rem]">
          {description}
        </span>
      </span>

      <span className="hidden shrink-0 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors group-hover:border-primary/40 sm:inline-flex">
        {browseLabel}
      </span>
    </label>
  );
}
