import {
  buildCanvasFont,
  canvasTextAlign,
  measureInkBox,
  traceRoundedRect,
} from "@/lib/canvas/text";
import {
  hexToRgba,
  normalizeHexColor,
} from "@/lib/invitation/config";
import { resolveInvitationFontFamily } from "@/lib/invitation/fonts";
import type { InvitationTextStyle } from "@/types/invitation";

export const PLACEHOLDER_GUEST = "Guest name";

export interface SelectionStyle {
  /**
   * Multiplier from CSS pixels to canvas backing pixels. The preview passes its
   * device pixel ratio so the selection frame stays visually consistent.
   */
  scale: number;
}

export interface DrawInvitationOptions {
  guestName: string;
  style: InvitationTextStyle;
  /** Dims the text (used for the placeholder when no guest list is loaded). */
  dimmed?: boolean;
  /** Draws the draggable selection frame; never used for exports. */
  selection?: SelectionStyle | null;
}

/**
 * Core rendering routine shared by the live preview, the result preview and the
 * batch exporter. Everything is proportional to the target width, so the exact
 * same composition scales from a thumbnail to the full-resolution export.
 */
export function drawInvitation(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  targetWidth: number,
  targetHeight: number,
  options: DrawInvitationOptions,
) {
  const { style, selection } = options;
  const text = options.guestName.replace(/\s+/g, " ").trim() || PLACEHOLDER_GUEST;

  ctx.save();
  ctx.clearRect(0, 0, targetWidth, targetHeight);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, targetWidth, targetHeight);

  const family = resolveInvitationFontFamily(style.fontId);
  const fontPx = Math.max(1, style.fontSize * targetWidth);

  ctx.save();
  ctx.translate(style.x * targetWidth, style.y * targetHeight);
  ctx.rotate((style.rotation * Math.PI) / 180);
  ctx.font = buildCanvasFont(style, fontPx, family);
  ctx.textAlign = canvasTextAlign(style.align);
  ctx.textBaseline = "alphabetic";

  if (style.shadow.enabled) {
    ctx.shadowColor = hexToRgba(style.shadow.color, style.shadow.opacity);
    ctx.shadowBlur = Math.max(0, style.shadow.blur * targetWidth);
    ctx.shadowOffsetX = style.shadow.offsetX * targetWidth;
    ctx.shadowOffsetY = style.shadow.offsetY * targetWidth;
  }

  ctx.fillStyle = normalizeHexColor(style.color, "#44291c");
  ctx.globalAlpha = options.dimmed ? 0.56 : 1;
  ctx.fillText(text, 0, 0);

  // Clear shadow state before drawing the crisp selection frame.
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.globalAlpha = 1;

  if (selection) {
    drawSelectionFrame(ctx, text, style, fontPx, family, selection.scale);
  }

  ctx.restore();
  ctx.restore();
}

function drawSelectionFrame(
  ctx: CanvasRenderingContext2D,
  text: string,
  style: InvitationTextStyle,
  fontPx: number,
  family: string,
  scale: number,
) {
  const box = measureInkBox(ctx, text, style, fontPx, family);
  const pad = 11 * scale;
  const left = box.left - pad;
  const top = box.top - pad;
  const width = box.width + pad * 2;
  const height = box.height + pad * 2;
  const radius = 8 * scale;

  // Soft white halo keeps the frame readable on dark or busy templates.
  traceRoundedRect(ctx, left, top, width, height, radius);
  ctx.lineWidth = 3.4 * scale;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
  ctx.setLineDash([]);
  ctx.stroke();

  traceRoundedRect(ctx, left, top, width, height, radius);
  ctx.lineWidth = 1.4 * scale;
  ctx.strokeStyle = "#2b1810";
  ctx.setLineDash([5 * scale, 4 * scale]);
  ctx.stroke();
  ctx.setLineDash([]);

  const handles: Array<[number, number]> = [
    [left, top],
    [left + width, top],
    [left + width, top + height],
    [left, top + height],
  ];

  for (const [handleX, handleY] of handles) {
    ctx.beginPath();
    ctx.arc(handleX, handleY, 6.2 * scale, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(handleX, handleY, 4.2 * scale, 0, Math.PI * 2);
    ctx.fillStyle = "#52a6f1";
    ctx.fill();
    ctx.lineWidth = 1.4 * scale;
    ctx.strokeStyle = "#2b1810";
    ctx.stroke();
  }
}
