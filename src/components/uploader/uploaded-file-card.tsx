"use client";

import * as React from "react";
import { RefreshCw, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface UploadedFileCardProps {
  title: string;
  meta: string;
  leading: React.ReactNode;
  onReplace: () => void;
  onRemove: () => void;
  disabled?: boolean;
  note?: string;
  className?: string;
}

export function UploadedFileCard({
  title,
  meta,
  leading,
  onReplace,
  onRemove,
  disabled = false,
  note,
  className,
}: UploadedFileCardProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border border-border bg-background/60 p-3 sm:gap-3.5 sm:p-3.5",
        className,
      )}
    >
      <div className="size-12 shrink-0 overflow-hidden rounded-xl bg-secondary">
        {leading}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground" title={title}>
          {title}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{meta}</p>
        {note ? (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#8f4f12] dark:text-[#f2c98f]">
            {note}
          </p>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 px-3"
          onClick={onReplace}
          disabled={disabled}
          aria-label={`Replace ${title}`}
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Replace</span>
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="rounded-full text-muted-foreground hover:text-foreground"
          onClick={onRemove}
          disabled={disabled}
          aria-label={`Remove ${title}`}
          title="Remove"
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
