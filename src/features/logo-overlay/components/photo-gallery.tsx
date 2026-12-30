"use client";

import * as React from "react";
import { Check, Plus } from "lucide-react";

import { cn } from "@/lib/utils";
import type { PhotoAsset } from "@/types/logo-overlay";

const INITIAL_VISIBLE = 36;
const PAGE_SIZE = 36;

interface PhotoGalleryProps {
  photos: PhotoAsset[];
  selectedIndex: number;
  disabled: boolean;
  onSelectPhoto: (index: number) => void;
}

/**
 * Visual photo list for the overlay preview: a vertical rail beside the
 * artboard on wide screens, a swipeable strip above it on smaller screens.
 * Images load natively and lazily; more entries reveal on demand.
 */
export function PhotoGallery({
  photos,
  selectedIndex,
  disabled,
  onSelectPhoto,
}: PhotoGalleryProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = React.useState(INITIAL_VISIBLE);

  const shownCount = Math.min(photos.length, Math.max(visibleCount, selectedIndex + 1));
  const remaining = photos.length - shownCount;

  React.useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const item = container.querySelector<HTMLElement>(
      `[data-photo-index="${selectedIndex}"]`,
    );
    if (!item) return;

    const containerRect = container.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    if (containerRect.width === 0 || containerRect.height === 0) return;

    const isVertical = getComputedStyle(container).flexDirection === "column";
    const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? "auto"
      : "smooth";
    const margin = 8;

    if (isVertical) {
      if (itemRect.top < containerRect.top + margin) {
        container.scrollTo({
          top: container.scrollTop + (itemRect.top - containerRect.top) - margin,
          behavior,
        });
      } else if (itemRect.bottom > containerRect.bottom - margin) {
        container.scrollTo({
          top: container.scrollTop + (itemRect.bottom - containerRect.bottom) + margin,
          behavior,
        });
      }
    } else if (itemRect.left < containerRect.left + margin) {
      container.scrollTo({
        left: container.scrollLeft + (itemRect.left - containerRect.left) - margin,
        behavior,
      });
    } else if (itemRect.right > containerRect.right - margin) {
      container.scrollTo({
        left: container.scrollLeft + (itemRect.right - containerRect.right) + margin,
        behavior,
      });
    }
  }, [selectedIndex, shownCount]);

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 max-w-full flex-col overflow-hidden rounded-2xl border border-border bg-background/50">
      <div className="hidden items-center justify-between gap-2 border-b border-border/70 px-2.5 py-2 text-[0.6875rem] font-semibold text-muted-foreground lg:flex">
        <span>All photos</span>
        <span className="tabular-nums">{photos.length}</span>
      </div>

      <div
        ref={scrollRef}
        role="group"
        aria-label="Photos to preview"
        className="scrollbar-subtle flex min-h-0 w-full min-w-0 max-w-full flex-1 gap-2 overflow-x-auto p-2 lg:flex-col lg:gap-2 lg:overflow-x-hidden lg:overflow-y-auto lg:p-1.5"
      >
        {photos.slice(0, shownCount).map((photo, index) => {
          const selected = index === selectedIndex;
          return (
            <button
              key={photo.id}
              type="button"
              data-photo-index={index}
              onClick={() => onSelectPhoto(index)}
              disabled={disabled}
              aria-pressed={selected}
              aria-label={`Preview ${photo.fileName}`}
              title={`${index + 1}. ${photo.fileName}`}
              className={cn(
                "group flex w-[98px] shrink-0 flex-col rounded-xl border p-1.5 text-left transition-[border-color,background-color,box-shadow] duration-200 lg:w-full",
                selected
                  ? "border-primary bg-secondary shadow-[inset_0_0_0_1px_var(--primary)]"
                  : "border-border bg-card hover:border-primary/40 hover:bg-secondary/45",
                disabled && "cursor-not-allowed opacity-60",
              )}
            >
              <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-[7px] bg-secondary ring-1 ring-black/10">
                {/* eslint-disable-next-line @next/next/no-img-element -- local object URL thumbnail */}
                <img
                  src={photo.url}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="absolute inset-0 block size-full object-cover"
                />
                {selected ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm"
                  >
                    <Check className="size-3" strokeWidth={3.2} />
                  </span>
                ) : null}
              </span>

              <span className="mt-1.5 flex items-center justify-between gap-1 px-0.5">
                <span
                  className={cn(
                    "truncate text-[0.6875rem] leading-tight font-medium",
                    selected ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {photo.fileName}
                </span>
                <span className="shrink-0 text-[0.625rem] leading-tight text-muted-foreground/80 tabular-nums">
                  {index + 1}
                </span>
              </span>
            </button>
          );
        })}

        {remaining > 0 ? (
          <button
            type="button"
            onClick={() => setVisibleCount(shownCount + PAGE_SIZE)}
            disabled={disabled}
            className="flex w-[86px] shrink-0 flex-col items-center justify-center gap-1.5 self-stretch rounded-xl border border-dashed border-input bg-background/40 px-2 py-4 text-center text-[0.6875rem] leading-tight font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-secondary/50 disabled:cursor-not-allowed disabled:opacity-60 lg:w-full lg:flex-row lg:gap-1.5 lg:py-2.5"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            Show {Math.min(PAGE_SIZE, remaining)} more
          </button>
        ) : null}
      </div>
    </div>
  );
}
