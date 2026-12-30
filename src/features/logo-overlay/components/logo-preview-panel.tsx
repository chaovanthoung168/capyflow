"use client";

import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
  Loader2,
  Move,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { PhotoGallery } from "@/features/logo-overlay/components/photo-gallery";
import {
  clampNormalizedCenter,
  computeLogoPlacement,
  drawPhotoWithLogo,
} from "@/lib/canvas/draw-logo";
import { cn } from "@/lib/utils";
import type {
  LogoAsset,
  LogoSettings,
  PhotoAsset,
} from "@/types/logo-overlay";

/** Keeps the preview card shorter than the viewport so it can stay sticky. */
function getPreviewHeightLimit() {
  if (typeof window === "undefined") return 460;
  return Math.round(Math.min(540, Math.max(300, window.innerHeight * 0.5)));
}

interface LogoPreviewPanelProps {
  photos: PhotoAsset[];
  /** Changes whenever the photo list changes, to reset the gallery window. */
  photoKey: string;
  logo: LogoAsset | null;
  settings: LogoSettings;
  selectedIndex: number;
  locked: boolean;
  onSelectPhoto: (index: number) => void;
  onPreviousPhoto: () => void;
  onNextPhoto: () => void;
  onRemovePhoto: (photo: PhotoAsset) => void;
  onSettingsChange: (patch: Partial<LogoSettings>) => void;
}

interface LoadedPhoto {
  url: string;
  image: HTMLImageElement;
}

interface LogoDragState {
  pointerId: number;
  /** Pointer position minus logo center at grab time, in normalized image space. */
  offsetX: number;
  offsetY: number;
  halfWidth: number;
  halfHeight: number;
}

export function LogoPreviewPanel({
  photos,
  photoKey,
  logo,
  settings,
  selectedIndex,
  locked,
  onSelectPhoto,
  onPreviousPhoto,
  onNextPhoto,
  onRemovePhoto,
  onSettingsChange,
}: LogoPreviewPanelProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const measureRef = React.useRef<HTMLDivElement>(null);
  const dragRef = React.useRef<LogoDragState | null>(null);

  const [availableWidth, setAvailableWidth] = React.useState(0);
  const [heightLimit, setHeightLimit] = React.useState(getPreviewHeightLimit);
  const [loadedPhoto, setLoadedPhoto] = React.useState<LoadedPhoto | null>(null);
  const [failedPhotoUrl, setFailedPhotoUrl] = React.useState<string | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const selectedPhoto = photos[selectedIndex] ?? null;
  const selectedPhotoUrl = selectedPhoto?.url ?? null;
  const showGallery = photos.length > 0;

  // Derived loading state avoids synchronous state resets when the selection changes.
  const photoImage =
    selectedPhoto && loadedPhoto && loadedPhoto.url === selectedPhoto.url
      ? loadedPhoto.image
      : null;
  const photoFailed = Boolean(selectedPhotoUrl && failedPhotoUrl === selectedPhotoUrl);
  const photoLoading = Boolean(selectedPhoto) && !photoImage && !photoFailed;
  const canDragLogo = Boolean(photoImage && logo && !locked);
  const isFreePosition = settings.freePosition !== null;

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
  }, []);

  /* ------------------- Decode the selected photo lazily --------------- */
  React.useEffect(() => {
    if (!selectedPhotoUrl) return;

    let active = true;
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (active) setLoadedPhoto({ url: selectedPhotoUrl, image });
    };
    image.onerror = () => {
      if (active) setFailedPhotoUrl(selectedPhotoUrl);
    };
    image.src = selectedPhotoUrl;

    return () => {
      active = false;
      image.onload = null;
      image.onerror = null;
    };
  }, [selectedPhotoUrl]);

  const displaySize = React.useMemo(() => {
    if (!photoImage || availableWidth <= 0) return null;
    const width0 = photoImage.naturalWidth;
    const height0 = photoImage.naturalHeight;
    if (!width0 || !height0) return null;
    const aspect = width0 / height0;
    const width = Math.min(availableWidth, heightLimit * aspect);
    const height = width / aspect;
    return { width, height };
  }, [photoImage, availableWidth, heightLimit]);

  /* --------------------------- Draw preview --------------------------- */
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !photoImage || !displaySize) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const backingWidth = Math.max(1, Math.round(displaySize.width * dpr));
    const backingHeight = Math.max(1, Math.round(displaySize.height * dpr));

    if (canvas.width !== backingWidth) canvas.width = backingWidth;
    if (canvas.height !== backingHeight) canvas.height = backingHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    drawPhotoWithLogo(
      ctx,
      photoImage,
      logo?.image ?? null,
      backingWidth,
      backingHeight,
      settings,
    );
  }, [photoImage, displaySize, logo, settings]);

  /* ------------------------- Logo dragging --------------------------- */
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas && !canDragLogo) canvas.style.cursor = "default";
  }, [canDragLogo]);

  const getLogoGeometry = React.useCallback(() => {
    if (!photoImage || !logo) return null;
    const imageWidth = photoImage.naturalWidth;
    const imageHeight = photoImage.naturalHeight;
    if (!imageWidth || !imageHeight) return null;

    const placement = computeLogoPlacement(
      imageWidth,
      imageHeight,
      logo.image.naturalWidth || logo.width,
      logo.image.naturalHeight || logo.height,
      settings,
    );

    return {
      centerXNorm: placement.centerX / imageWidth,
      centerYNorm: placement.centerY / imageHeight,
      halfWidthNorm: placement.width / (2 * imageWidth),
      halfHeightNorm: placement.height / (2 * imageHeight),
    };
  }, [photoImage, logo, settings]);

  const isPointerOnLogo = React.useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      const geometry = getLogoGeometry();
      if (!canvas || !geometry) return false;

      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;

      const localX = clientX - rect.left - geometry.centerXNorm * rect.width;
      const localY = clientY - rect.top - geometry.centerYNorm * rect.height;

      // Rotate the pointer into the logo's local, unrotated coordinate space.
      const angle = (-settings.rotation * Math.PI) / 180;
      const rotatedX = localX * Math.cos(angle) - localY * Math.sin(angle);
      const rotatedY = localX * Math.sin(angle) + localY * Math.cos(angle);

      const halfWidth = geometry.halfWidthNorm * rect.width;
      const halfHeight = geometry.halfHeightNorm * rect.height;
      const padding = 10;

      return (
        Math.abs(rotatedX) <= halfWidth + padding &&
        Math.abs(rotatedY) <= halfHeight + padding
      );
    },
    [getLogoGeometry, settings.rotation],
  );

  const handleCanvasPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canDragLogo) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    const canvas = canvasRef.current;
    const geometry = getLogoGeometry();
    if (!canvas || !geometry) return;
    if (!isPointerOnLogo(event.clientX, event.clientY)) return;

    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    event.preventDefault();
    canvas.focus({ preventScroll: true });

    const pointerX = (event.clientX - rect.left) / rect.width;
    const pointerY = (event.clientY - rect.top) / rect.height;

    dragRef.current = {
      pointerId: event.pointerId,
      offsetX: pointerX - geometry.centerXNorm,
      offsetY: pointerY - geometry.centerYNorm,
      halfWidth: geometry.halfWidthNorm,
      halfHeight: geometry.halfHeightNorm,
    };

    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is a nice-to-have; dragging still works inside the canvas.
    }

    setIsDragging(true);
    canvas.style.cursor = "grabbing";
  };

  const handleCanvasPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const drag = dragRef.current;
    if (drag && drag.pointerId === event.pointerId) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const pointerX = (event.clientX - rect.left) / rect.width;
      const pointerY = (event.clientY - rect.top) / rect.height;
      const next = clampNormalizedCenter(
        pointerX - drag.offsetX,
        pointerY - drag.offsetY,
        drag.halfWidth,
        drag.halfHeight,
      );

      onSettingsChange({
        freePosition: {
          x: Math.round(next.x * 10000) / 10000,
          y: Math.round(next.y * 10000) / 10000,
        },
      });
      return;
    }

    if (!canDragLogo) {
      canvas.style.cursor = "default";
      return;
    }

    canvas.style.cursor = isPointerOnLogo(event.clientX, event.clientY)
      ? "grab"
      : "default";
  };

  const endCanvasDrag = (event: React.PointerEvent<HTMLCanvasElement>) => {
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
        canDragLogo && isPointerOnLogo(event.clientX, event.clientY)
          ? "grab"
          : "default";
    }
  };

  const handleCanvasKeyDown = (event: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (!canDragLogo) return;

    const step = event.shiftKey ? 0.02 : 0.005;
    let dx = 0;
    let dy = 0;

    switch (event.key) {
      case "ArrowLeft":
        dx = -step;
        break;
      case "ArrowRight":
        dx = step;
        break;
      case "ArrowUp":
        dy = -step;
        break;
      case "ArrowDown":
        dy = step;
        break;
      default:
        return;
    }

    const geometry = getLogoGeometry();
    if (!geometry) return;

    event.preventDefault();
    const baseX = settings.freePosition?.x ?? geometry.centerXNorm;
    const baseY = settings.freePosition?.y ?? geometry.centerYNorm;
    const next = clampNormalizedCenter(
      baseX + dx,
      baseY + dy,
      geometry.halfWidthNorm,
      geometry.halfHeightNorm,
    );

    onSettingsChange({
      freePosition: {
        x: Math.round(next.x * 10000) / 10000,
        y: Math.round(next.y * 10000) / 10000,
      },
    });
  };

  let subtitle = "Add photos to see how your logo lands on them.";
  if (selectedPhoto) {
    subtitle = logo
      ? `Exactly how your logo lands on ${selectedPhoto.fileName}.`
      : `Showing ${selectedPhoto.fileName}. Add a logo in step 2 to stamp it on every photo.`;
  } else if (logo) {
    subtitle = "Logo ready. Add photos in step 1 to start stamping it onto every image.";
  }

  return (
    <section
      id="overlay-preview"
      aria-labelledby="overlay-preview-heading"
      className="scroll-mt-24 rounded-[28px] border border-border bg-card p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2.5">
        <div className="min-w-0">
          <h2
            id="overlay-preview-heading"
            className="font-display text-[1.2rem] leading-tight font-semibold tracking-[-0.025em]"
          >
            Live preview
          </h2>
          <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted-foreground">
            {subtitle}
          </p>
        </div>

        {showGallery ? (
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="rounded-full border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground tabular-nums">
              {selectedIndex + 1} of {photos.length}
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-9 rounded-full"
              onClick={onPreviousPhoto}
              disabled={locked}
              aria-label="Previous photo"
              title="Previous photo"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-9 rounded-full"
              onClick={onNextPhoto}
              disabled={locked}
              aria-label="Next photo"
              title="Next photo"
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
        {showGallery ? (
          <div className="order-1 w-full min-w-0 max-w-full lg:relative lg:order-none lg:min-h-0">
            <div className="w-full min-w-0 max-w-full lg:absolute lg:inset-0">
              <PhotoGallery
                key={photoKey}
                photos={photos}
                selectedIndex={selectedIndex}
                disabled={locked}
                onSelectPhoto={onSelectPhoto}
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
              {!selectedPhoto ? (
                <EmptyPreview hasLogo={Boolean(logo)} />
              ) : photoImage && displaySize ? (
                <canvas
                  ref={canvasRef}
                  data-overlay-canvas="true"
                  tabIndex={canDragLogo ? 0 : -1}
                  role={canDragLogo ? "application" : "img"}
                  title={canDragLogo ? "Drag the logo to move it" : undefined}
                  aria-label={
                    canDragLogo
                      ? `Logo overlay preview for ${selectedPhoto.fileName}. Drag the logo to move it anywhere, or use the arrow keys.`
                      : `Logo overlay preview for ${selectedPhoto.fileName}`
                  }
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={endCanvasDrag}
                  onPointerCancel={endCanvasDrag}
                  onPointerLeave={(event) => {
                    if (!dragRef.current) event.currentTarget.style.cursor = "default";
                  }}
                  onKeyDown={handleCanvasKeyDown}
                  className={cn(
                    "block shrink-0 rounded-[2px] bg-white shadow-[0_22px_45px_-22px_rgba(68,41,28,0.45)] ring-1 ring-black/10 transition-shadow",
                    isDragging && "shadow-[0_26px_55px_-22px_rgba(68,41,28,0.58)]",
                  )}
                  style={{
                    width: `${displaySize.width}px`,
                    height: `${displaySize.height}px`,
                    touchAction: canDragLogo ? "none" : "auto",
                  }}
                />
              ) : photoFailed ? (
                <div className="flex max-w-[17rem] flex-col items-center px-4 py-10 text-center">
                  <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                    <ImageOff className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-foreground">
                    We couldn&rsquo;t open this photo
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    It may be damaged. Remove it and add it again, or pick another
                    photo from the list.
                  </p>
                </div>
              ) : photoLoading ? (
                <div
                  className="flex flex-col items-center gap-2.5 py-16 text-muted-foreground"
                  role="status"
                >
                  <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                  <p className="text-xs">Opening photo…</p>
                </div>
              ) : (
                <div className="h-[280px]" aria-hidden="true" />
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
              {selectedPhoto && logo ? (
                <Move className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              ) : null}
              <span>
                {selectedPhoto
                  ? logo
                    ? isFreePosition
                      ? "Logo placed by hand. Drag it on the preview to fine-tune, or pick a preset in step 3."
                      : "Drag the logo on the preview to move it, or adjust the controls in step 3."
                    : "Add a logo in step 2 to stamp it onto every photo."
                  : "Your photos and logo come together here."}
              </span>
            </p>

            {selectedPhoto ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 shrink-0 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                onClick={() => onRemovePhoto(selectedPhoto)}
                disabled={locked}
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Remove photo
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {selectedPhoto
          ? `Previewing ${selectedPhoto.fileName}, photo ${selectedIndex + 1} of ${photos.length}.`
          : ""}
      </p>
    </section>
  );
}

function EmptyPreview({ hasLogo }: { hasLogo: boolean }) {
  return (
    <div className="flex flex-col items-center px-4 py-8 text-center">
      <svg
        viewBox="0 0 220 156"
        className="h-auto w-[190px]"
        aria-hidden="true"
        fill="none"
      >
        <rect
          x="24"
          y="28"
          width="128"
          height="98"
          rx="10"
          transform="rotate(-6 24 28)"
          fill="#EBD6B6"
        />
        <rect x="52" y="20" width="144" height="112" rx="10" fill="#44291C" />
        <rect x="60" y="28" width="128" height="96" rx="6" fill="#BFDDF8" />
        <circle cx="158" cy="56" r="13" fill="#FCEED7" />
        <path d="M60 112 L96 72 L118 94 L138 76 L188 116 V118 a6 6 0 0 1 -6 6 H66 a6 6 0 0 1 -6 -6 Z" fill="#44291C" />
        <path d="M60 108 C82 98 100 114 124 106 C146 98 164 112 188 102 V118 a6 6 0 0 1 -6 6 H66 a6 6 0 0 1 -6 -6 Z" fill="#52A6F1" />
        <rect
          x="146"
          y="106"
          width="44"
          height="26"
          rx="6"
          fill="#FCEED7"
          stroke="#44291C"
          strokeWidth="2"
        />
        <circle cx="158" cy="119" r="5" fill="#52A6F1" />
        <rect x="167" y="116" width="16" height="3" rx="1.5" fill="#44291C" />
        <rect x="167" y="122" width="10" height="3" rx="1.5" fill="#44291C" opacity="0.45" />
      </svg>

      <p className="font-display mt-5 text-lg font-semibold tracking-[-0.02em] text-foreground">
        Your photo set starts here
      </p>
      <p className="mt-1.5 max-w-[19rem] text-sm leading-relaxed text-muted-foreground">
        {hasLogo
          ? "Add JPG or PNG photos in step 1 and your logo will be stamped onto each one."
          : "Add photos and a logo to start stamping every image in one pass."}
      </p>
    </div>
  );
}
