import { getLogoAnchor } from "@/lib/logo-overlay/config";
import { clamp } from "@/lib/utils";
import type { LogoSettings } from "@/types/logo-overlay";

export interface LogoPlacement {
  centerX: number;
  centerY: number;
  width: number;
  height: number;
}

/**
 * Clamp a normalized logo center so the whole logo stays inside the image on
 * each axis. If the logo is wider or taller than the image it is centered.
 */
export function clampNormalizedCenter(
  x: number,
  y: number,
  halfWidth: number,
  halfHeight: number,
): { x: number; y: number } {
  const clampAxis = (value: number, half: number) =>
    half >= 0.5 ? 0.5 : Math.min(1 - half, Math.max(half, value));
  return {
    x: clampAxis(x, halfWidth),
    y: clampAxis(y, halfHeight),
  };
}

/**
 * Work out where the logo sits on a canvas of a given size. All measurements
 * derive from the target width/height so the live preview and full-resolution
 * exports place the logo identically. A free position (from dragging on the
 * preview) overrides the anchor + margin calculation.
 */
export function computeLogoPlacement(
  canvasWidth: number,
  canvasHeight: number,
  logoSpriteWidth: number,
  logoSpriteHeight: number,
  settings: LogoSettings,
): LogoPlacement {
  const width = Math.max(1, settings.width * canvasWidth);
  const naturalAspect =
    logoSpriteWidth > 0 && logoSpriteHeight > 0
      ? logoSpriteHeight / logoSpriteWidth
      : 1;
  const height = settings.lockAspect
    ? Math.max(1, width * naturalAspect)
    : Math.max(1, settings.height * canvasHeight);

  if (settings.freePosition) {
    const center = clampNormalizedCenter(
      settings.freePosition.x,
      settings.freePosition.y,
      width / (2 * canvasWidth),
      height / (2 * canvasHeight),
    );
    return {
      centerX: center.x * canvasWidth,
      centerY: center.y * canvasHeight,
      width,
      height,
    };
  }

  const anchor = getLogoAnchor(settings.anchor);
  const marginX = settings.marginX * canvasWidth;
  const marginY = settings.marginY * canvasHeight;

  const centerX =
    anchor.column === "left"
      ? marginX + width / 2
      : anchor.column === "right"
        ? canvasWidth - marginX - width / 2
        : canvasWidth / 2;

  const centerY =
    anchor.row === "top"
      ? marginY + height / 2
      : anchor.row === "bottom"
        ? canvasHeight - marginY - height / 2
        : canvasHeight / 2;

  return { centerX, centerY, width, height };
}

/** Draw just the logo overlay on top of whatever is already on the canvas. */
export function drawLogoOverlay(
  ctx: CanvasRenderingContext2D,
  logoImage: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number,
  settings: LogoSettings,
) {
  const placement = computeLogoPlacement(
    canvasWidth,
    canvasHeight,
    logoImage.naturalWidth || logoImage.width,
    logoImage.naturalHeight || logoImage.height,
    settings,
  );

  ctx.save();
  ctx.globalAlpha = clamp(settings.opacity, 0, 1);
  ctx.translate(placement.centerX, placement.centerY);
  ctx.rotate((settings.rotation * Math.PI) / 180);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    logoImage,
    -placement.width / 2,
    -placement.height / 2,
    placement.width,
    placement.height,
  );
  ctx.restore();
}

export interface DrawPhotoOptions {
  /** Solid backdrop drawn before the photo (used for JPG exports). */
  background?: string;
}

/**
 * Shared renderer for the live preview and the batch exporter: clears the
 * canvas, draws the photo edge-to-edge, then stamps the logo on top.
 */
export function drawPhotoWithLogo(
  ctx: CanvasRenderingContext2D,
  photoImage: HTMLImageElement,
  logoImage: HTMLImageElement | null,
  canvasWidth: number,
  canvasHeight: number,
  settings: LogoSettings,
  options?: DrawPhotoOptions,
) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  if (options?.background) {
    ctx.fillStyle = options.background;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(photoImage, 0, 0, canvasWidth, canvasHeight);

  if (logoImage) {
    drawLogoOverlay(ctx, logoImage, canvasWidth, canvasHeight, settings);
  }

  ctx.restore();
}
