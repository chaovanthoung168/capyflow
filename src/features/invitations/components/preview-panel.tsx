"use client";

import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  LocateFixed,
  Move,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { GuestGallery } from "@/features/invitations/components/guest-gallery";
import {
  PLACEHOLDER_GUEST,
  drawInvitation,
} from "@/lib/canvas/draw-invitation";
import {
  measureInkBox,
  pointInPaddedBox,
} from "@/lib/canvas/text";
import { loadInvitationFont } from "@/lib/invitation/fonts";
import { clamp, cn } from "@/lib/utils";
import type {
  EditScope,
  GuestStyleMap,
  InvitationTextStyle,
  TemplateAsset,
} from "@/types/invitation";

/** Keeps the preview card shorter than the viewport so it can stay sticky. */
function getPreviewHeightLimit() {
  if (typeof window === "undefined") return 460;
  return Math.round(Math.min(540, Math.max(300, window.innerHeight * 0.5)));
}

interface PreviewPanelProps {
  template: TemplateAsset | null;
  /** Shared style; guests with an override use their own copy instead. */
  style: InvitationTextStyle;
  guestStyles: GuestStyleMap;
  scope: EditScope;
  guestName: string | null;
  guestIndex: number;
  totalGuests: number;
  guests: string[];
  /** Changes whenever the guest list/column/template changes, to reset the gallery window. */
  galleryKey: string;
  /** True while a batch is being generated or a ZIP is being packaged. */
  locked: boolean;
  onSelectGuest: (index: number) => void;
  onPreviousGuest: () => void;
  onNextGuest: () => void;
  /** Direct edits on the artwork (drag / arrow keys) target the previewed guest. */
  onPreviewStyleChange: (patch: Partial<InvitationTextStyle>) => void;
  onRecenter: () => void;
}

interface DragState {
  pointerId: number;
  startNormX: number;
  startNormY: number;
  startX: number;
  startY: number;
}

export function PreviewPanel({
  template,
  style,
  guestStyles,
  scope,
  guestName,
  guestIndex,
  totalGuests,
  guests,
  galleryKey,
  locked,
  onSelectGuest,
  onPreviousGuest,
  onNextGuest,
  onPreviewStyleChange,
  onRecenter,
}: PreviewPanelProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const measureRef = React.useRef<HTMLDivElement>(null);
  const dragRef = React.useRef<DragState | null>(null);

  const [availableWidth, setAvailableWidth] = React.useState(0);
  const [heightLimit, setHeightLimit] = React.useState(getPreviewHeightLimit);
  const [isDragging, setIsDragging] = React.useState(false);

  const canBrowse = totalGuests > 0;
  const canDrag = Boolean(template && guestName && !locked);
  const showGallery = Boolean(template && canBrowse);

  const selectedOverride = guestName ? guestStyles[guestIndex] : undefined;
  const hasOverride = Boolean(selectedOverride);
  /** What the large preview actually draws for the selected guest. */
  const previewStyle = selectedOverride ?? style;

  React.useEffect(() => {
    const syncHeightLimit = () => setHeightLimit(getPreviewHeightLimit());
    syncHeightLimit();
    window.addEventListener("resize", syncHeightLimit);
    return () => window.removeEventListener("resize", syncHeightLimit);
  }, []);

  /* ----------------------- Track available width ---------------------- */
  React.useEffect(() => {
    const element = measureRef.current;
    if (!element) return;

    const updateWidth = (width: number) => {
      setAvailableWidth((current) =>
        Math.abs(current - width) > 0.5 ? width : current,
      );
    };

    updateWidth(element.getBoundingClientRect().width);
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) updateWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [template]);

  const displaySize = React.useMemo(() => {
    if (!template || availableWidth <= 0) return null;
    const aspect = template.width / template.height;
    const width = Math.min(availableWidth, heightLimit * aspect);
    const height = width / aspect;
    return { width, height, aspect };
  }, [template, availableWidth, heightLimit]);

  /* --------------------------- Draw preview --------------------------- */
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !template || !displaySize) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const backingWidth = Math.max(1, Math.round(displaySize.width * dpr));
    const backingHeight = Math.max(1, Math.round(displaySize.height * dpr));

    if (canvas.width !== backingWidth) canvas.width = backingWidth;
    if (canvas.height !== backingHeight) canvas.height = backingHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let active = true;
    const text = guestName ?? PLACEHOLDER_GUEST;

    const draw = () => {
      drawInvitation(ctx, template.image, backingWidth, backingHeight, {
        guestName: text,
        style: previewStyle,
        dimmed: !guestName,
        selection: guestName ? { scale: dpr } : null,
      });
    };

    draw();

    loadInvitationFont(previewStyle.fontId, previewStyle.bold, previewStyle.italic)
      .then(() => {
        if (active) draw();
      })
      .catch(() => {
        // The fallback face is already on screen.
      });

    return () => {
      active = false;
    };
  }, [template, previewStyle, guestName, displaySize]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas && !canDrag) canvas.style.cursor = "default";
  }, [canDrag]);

  /* ----------------------------- Pointer ------------------------------ */
  const isPointerOverName = React.useCallback(
    (clientX: number, clientY: number): boolean => {
      const canvas = canvasRef.current;
      if (!canvas || !template || !guestName) return false;

      const ctx = canvas.getContext("2d");
      if (!ctx) return false;

      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return false;

      const imageX = ((clientX - rect.left) / rect.width) * template.width;
      const imageY = ((clientY - rect.top) / rect.height) * template.height;
      const anchorX = previewStyle.x * template.width;
      const anchorY = previewStyle.y * template.height;

      // Rotate the pointer into the text's local, unrotated coordinate space.
      const angle = (-previewStyle.rotation * Math.PI) / 180;
      const dx = imageX - anchorX;
      const dy = imageY - anchorY;
      const localX = dx * Math.cos(angle) - dy * Math.sin(angle);
      const localY = dx * Math.sin(angle) + dy * Math.cos(angle);

      const fontPx = previewStyle.fontSize * template.width;
      const box = measureInkBox(ctx, guestName, previewStyle, fontPx);
      const padding = 14 * (template.width / rect.width);

      return pointInPaddedBox(box, localX, localY, padding);
    },
    [template, guestName, previewStyle],
  );

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canDrag || !template || !guestName) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (!isPointerOverName(event.clientX, event.clientY)) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    event.preventDefault();
    canvas.focus({ preventScroll: true });

    const rect = canvas.getBoundingClientRect();
    dragRef.current = {
      pointerId: event.pointerId,
      startNormX: (event.clientX - rect.left) / rect.width,
      startNormY: (event.clientY - rect.top) / rect.height,
      startX: previewStyle.x,
      startY: previewStyle.y,
    };

    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is a nice-to-have; dragging still works inside the canvas.
    }

    setIsDragging(true);
    canvas.style.cursor = "grabbing";
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !template || !guestName) return;

    const drag = dragRef.current;
    if (drag && drag.pointerId === event.pointerId) {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const normX = (event.clientX - rect.left) / rect.width;
      const normY = (event.clientY - rect.top) / rect.height;
      const nextX = clamp(drag.startX + (normX - drag.startNormX), 0, 1);
      const nextY = clamp(drag.startY + (normY - drag.startNormY), 0, 1);

      onPreviewStyleChange({
        x: Math.round(nextX * 10000) / 10000,
        y: Math.round(nextY * 10000) / 10000,
      });
      return;
    }

    if (!canDrag) {
      canvas.style.cursor = "default";
      return;
    }

    canvas.style.cursor = isPointerOverName(event.clientX, event.clientY)
      ? "grab"
      : "default";
  };

  const endDrag = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const canvas = canvasRef.current;
    dragRef.current = null;
    setIsDragging(false);

    if (canvas) {
      try {
        if (canvas.hasPointerCapture(event.pointerId)) {
          canvas.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore capture release failures.
      }
      canvas.style.cursor =
        canDrag && isPointerOverName(event.clientX, event.clientY)
          ? "grab"
          : "default";
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (!canDrag) return;

    const step = event.shiftKey ? 0.02 : 0.005;
    let nextX = previewStyle.x;
    let nextY = previewStyle.y;

    switch (event.key) {
      case "ArrowLeft":
        nextX -= step;
        break;
      case "ArrowRight":
        nextX += step;
        break;
      case "ArrowUp":
        nextY -= step;
        break;
      case "ArrowDown":
        nextY += step;
        break;
      default:
        return;
    }

    event.preventDefault();
    onPreviewStyleChange({
      x: Math.round(clamp(nextX, 0, 1) * 10000) / 10000,
      y: Math.round(clamp(nextY, 0, 1) * 10000) / 10000,
    });
  };

  let subtitle = "See your template and the name together before you generate.";
  if (template) {
    if (guestName && scope === "guest") {
      subtitle = `Editing ${guestName} only. Everyone else keeps the shared style.`;
    } else if (guestName && hasOverride) {
      subtitle = `Showing ${guestName} with a custom style.`;
    } else {
      subtitle = "Exactly what each guest's file will look like.";
    }
  }

  const hintText = !template
    ? "Your design and names come together here."
    : canBrowse
      ? "Drag the name on the artwork, or focus it and use the arrow keys."
      : "This is the placeholder. Add a guest list to drop in real names.";

  return (
    <section
      id="preview"
      aria-labelledby="preview-heading"
      className="scroll-mt-24 rounded-[28px] border border-border bg-card p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2.5">
        <div className="min-w-0">
          <h2
            id="preview-heading"
            className="font-display text-[1.2rem] leading-tight font-semibold tracking-[-0.025em]"
          >
            Live preview
          </h2>
          <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted-foreground">
            {subtitle}
          </p>
        </div>

        {template && canBrowse ? (
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="rounded-full border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground tabular-nums">
              {guestIndex + 1} of {totalGuests}
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-9 rounded-full"
              onClick={onPreviousGuest}
              disabled={locked}
              aria-label="Previous guest"
              title="Previous guest"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-9 rounded-full"
              onClick={onNextGuest}
              disabled={locked}
              aria-label="Next guest"
              title="Next guest"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        ) : null}
      </div>

      <div
        className={cn(
          "mt-4",
          showGallery &&
            "flex flex-col gap-3 lg:grid lg:grid-cols-[7rem_minmax(0,1fr)] xl:grid-cols-[7.5rem_minmax(0,1fr)]",
        )}
      >
        {showGallery && template ? (
          <div className="order-1 w-full min-w-0 max-w-full lg:relative lg:order-none lg:min-h-0">
            <div className="w-full min-w-0 max-w-full lg:absolute lg:inset-0">
              <GuestGallery
                key={galleryKey}
                template={template}
                guests={guests}
                selectedIndex={guestIndex}
                baseStyle={style}
                guestStyles={guestStyles}
                disabled={locked}
                onSelectGuest={onSelectGuest}
              />
            </div>
          </div>
        ) : null}

        <div className={cn("min-w-0", showGallery && "order-2 lg:order-none")}>
          <div className="bg-dot-grid rounded-2xl border border-border bg-secondary/40 p-3 sm:p-5">
            <div
              ref={measureRef}
              className="flex min-h-[280px] w-full items-center justify-center"
            >
              {template && displaySize ? (
                <canvas
                  ref={canvasRef}
                  data-preview-canvas="true"
                  tabIndex={canDrag ? 0 : -1}
                  role={canDrag ? "application" : "img"}
                  aria-label={
                    guestName
                      ? `Invitation preview for ${guestName}. Drag the name to reposition it, or use the arrow keys.`
                      : "Invitation template preview with a placeholder name."
                  }
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  onPointerLeave={(event) => {
                    if (!dragRef.current) event.currentTarget.style.cursor = "default";
                  }}
                  onKeyDown={handleKeyDown}
                  className={cn(
                    "block shrink-0 rounded-[2px] bg-white shadow-[0_22px_45px_-22px_rgba(68,41,28,0.45)] ring-1 ring-black/10 transition-shadow",
                    isDragging && "shadow-[0_26px_55px_-22px_rgba(68,41,28,0.55)]",
                  )}
                  style={{
                    width: `${displaySize.width}px`,
                    height: `${displaySize.height}px`,
                    touchAction: canDrag ? "none" : "auto",
                  }}
                />
              ) : template ? (
                <div className="h-[280px]" aria-hidden="true" />
              ) : (
                <EmptyPreview />
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
              {template ? (
                <Move className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              ) : null}
              <span>{hintText}</span>
            </p>

            {template ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 shrink-0 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                onClick={onRecenter}
                disabled={!guestName || locked}
              >
                <LocateFixed className="size-3.5" aria-hidden="true" />
                Recenter name
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {guestName
          ? `Previewing ${guestName}, guest ${guestIndex + 1} of ${totalGuests}${
              hasOverride ? ", custom style" : ""
            }.`
          : ""}
      </p>
    </section>
  );
}

function EmptyPreview() {
  return (
    <div className="flex flex-col items-center px-4 py-8 text-center">
      <svg
        viewBox="0 0 200 152"
        className="h-auto w-[172px]"
        aria-hidden="true"
        fill="none"
      >
        <rect
          x="24"
          y="26"
          width="96"
          height="118"
          rx="8"
          transform="rotate(-9 24 26)"
          fill="#EBD6B6"
        />
        <rect
          x="84"
          y="22"
          width="96"
          height="118"
          rx="8"
          transform="rotate(8 84 22)"
          fill="#BFDDF8"
        />
        <rect x="48" y="14" width="104" height="128" rx="9" fill="#44291C" />
        <circle cx="133" cy="33" r="20" fill="#52A6F1" />
        <circle cx="130" cy="30" r="13" stroke="#2B1810" strokeOpacity="0.22" strokeWidth="1.2" />
        <rect x="75" y="40" width="50" height="4" rx="2" fill="#FCEED7" fillOpacity="0.55" />
        <rect x="63" y="53" width="74" height="9" rx="4.5" fill="#FCEED7" fillOpacity="0.9" />
        <rect x="71" y="68" width="58" height="9" rx="4.5" fill="#FCEED7" fillOpacity="0.9" />
        <rect x="82" y="87" width="36" height="2.5" rx="1.25" fill="#FCEED7" fillOpacity="0.35" />
        <rect x="63" y="108" width="74" height="22" rx="5" fill="#52A6F1" />
        <rect x="79" y="117" width="42" height="5" rx="2.5" fill="#2B1810" />
      </svg>

      <p className="font-display mt-5 text-lg font-semibold tracking-[-0.02em] text-foreground">
        Your invitation takes shape here
      </p>
      <p className="mt-1.5 max-w-[19rem] text-sm leading-relaxed text-muted-foreground">
        Add a JPG or PNG template in step 1, then watch names land right on the artwork.
      </p>
    </div>
  );
}
