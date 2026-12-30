"use client";

import * as React from "react";
import { Check, Pencil, Plus } from "lucide-react";

import { drawInvitation } from "@/lib/canvas/draw-invitation";
import { loadInvitationFont } from "@/lib/invitation/fonts";
import { cn } from "@/lib/utils";
import type {
  GuestStyleMap,
  InvitationTextStyle,
  TemplateAsset,
} from "@/types/invitation";

const INITIAL_VISIBLE = 48;
const PAGE_SIZE = 48;
const THUMB_MAX_WIDTH = 200;
const THUMB_MAX_HEIGHT = 320;

interface GuestGalleryProps {
  template: TemplateAsset;
  guests: string[];
  selectedIndex: number;
  baseStyle: InvitationTextStyle;
  guestStyles: GuestStyleMap;
  disabled: boolean;
  onSelectGuest: (index: number) => void;
}

interface ThumbSize {
  width: number;
  height: number;
}

function getThumbnailSize(template: TemplateAsset): ThumbSize {
  const exactHeight = (THUMB_MAX_WIDTH * template.height) / template.width;
  if (exactHeight <= THUMB_MAX_HEIGHT) {
    return {
      width: THUMB_MAX_WIDTH,
      height: Math.max(1, Math.round(exactHeight)),
    };
  }
  return {
    width: Math.max(1, Math.round((THUMB_MAX_HEIGHT * template.width) / template.height)),
    height: THUMB_MAX_HEIGHT,
  };
}

/**
 * Visual guest list for the preview panel. On wide screens it is a vertical
 * thumbnail rail beside the artboard; on smaller screens it becomes a swipeable
 * strip above it. Thumbnails are real rendered invitations, drawn lazily as they
 * scroll into view, so a long guest list stays light on memory.
 */
export function GuestGallery({
  template,
  guests,
  selectedIndex,
  baseStyle,
  guestStyles,
  disabled,
  onSelectGuest,
}: GuestGalleryProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = React.useState(INITIAL_VISIBLE);

  // Reveal a guest immediately when navigation moves past the rendered window.
  const shownCount = Math.min(guests.length, Math.max(visibleCount, selectedIndex + 1));
  const remaining = guests.length - shownCount;

  React.useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const item = container.querySelector<HTMLElement>(
      `[data-guest-index="${selectedIndex}"]`,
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
        <span>All guests</span>
        <span className="tabular-nums">{guests.length}</span>
      </div>

      <div
        ref={scrollRef}
        role="group"
        aria-label="Guest invitations"
        className="scrollbar-subtle flex min-h-0 w-full min-w-0 max-w-full flex-1 gap-2 overflow-x-auto p-2 lg:flex-col lg:gap-2 lg:overflow-x-hidden lg:overflow-y-auto lg:p-1.5"
      >
        {guests.slice(0, shownCount).map((name, index) => {
          const override = guestStyles[index];
          return (
            <GuestThumb
              key={index}
              index={index}
              name={name}
              template={template}
              style={override ?? baseStyle}
              selected={index === selectedIndex}
              hasOverride={Boolean(override)}
              disabled={disabled}
              scrollRootRef={scrollRef}
              onSelect={onSelectGuest}
            />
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

function GuestThumb({
  index,
  name,
  template,
  style,
  selected,
  hasOverride,
  disabled,
  scrollRootRef,
  onSelect,
}: {
  index: number;
  name: string;
  template: TemplateAsset;
  style: InvitationTextStyle;
  selected: boolean;
  hasOverride: boolean;
  disabled: boolean;
  scrollRootRef: React.RefObject<HTMLDivElement | null>;
  onSelect: (index: number) => void;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [shouldDraw, setShouldDraw] = React.useState(false);

  // Only allocate and paint canvases once they are near the visible strip.
  React.useEffect(() => {
    if (shouldDraw) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (typeof IntersectionObserver === "undefined") {
      const frame = window.requestAnimationFrame(() => setShouldDraw(true));
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldDraw(true);
          observer.disconnect();
        }
      },
      { root: scrollRootRef.current, rootMargin: "160px" },
    );

    observer.observe(canvas);
    return () => observer.disconnect();
  }, [shouldDraw, scrollRootRef]);

  React.useEffect(() => {
    if (!shouldDraw) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const size = getThumbnailSize(template);
    if (canvas.width !== size.width) canvas.width = size.width;
    if (canvas.height !== size.height) canvas.height = size.height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let active = true;
    const draw = () => {
      drawInvitation(ctx, template.image, size.width, size.height, {
        guestName: name,
        style,
      });
    };

    draw();
    loadInvitationFont(style.fontId, style.bold, style.italic)
      .then(() => {
        if (active) draw();
      })
      .catch(() => {
        // The already-drawn fallback face stays in place.
      });

    return () => {
      active = false;
    };
  }, [shouldDraw, template, name, style]);

  return (
    <button
      type="button"
      data-guest-index={index}
      onClick={() => onSelect(index)}
      disabled={disabled}
      aria-pressed={selected}
      aria-label={`Edit invitation for ${name}${hasOverride ? ", custom style" : ""}`}
      title={`${index + 1}. ${name}${hasOverride ? " — custom style" : ""}`}
      className={cn(
        "group flex w-[98px] shrink-0 flex-col rounded-xl border p-1.5 text-left transition-[border-color,background-color,box-shadow] duration-200 lg:w-full",
        selected
          ? "border-primary bg-secondary shadow-[inset_0_0_0_1px_var(--primary)]"
          : "border-border bg-card hover:border-primary/40 hover:bg-secondary/45",
        disabled && "cursor-not-allowed opacity-60",
      )}
    >
      <span
        className="relative block w-full overflow-hidden rounded-[7px] bg-white ring-1 ring-black/10"
        style={{ aspectRatio: `${template.width} / ${template.height}` }}
      >
        <canvas
          ref={canvasRef}
          width={1}
          height={1}
          aria-hidden="true"
          className="absolute inset-0 block size-full"
        />

        {selected ? (
          <span
            aria-hidden="true"
            className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm"
          >
            <Check className="size-3" strokeWidth={3.2} />
          </span>
        ) : null}

        {hasOverride ? (
          <span
            title="Custom style for this guest"
            className="absolute bottom-1 left-1 flex size-5 items-center justify-center rounded-full bg-sky text-espresso shadow-sm ring-1 ring-espresso/15"
          >
            <Pencil className="size-2.5" strokeWidth={2.5} aria-hidden="true" />
            <span className="sr-only">Custom style</span>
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
          {name}
        </span>
        <span className="shrink-0 text-[0.625rem] leading-tight text-muted-foreground/80 tabular-nums">
          {index + 1}
        </span>
      </span>
    </button>
  );
}
