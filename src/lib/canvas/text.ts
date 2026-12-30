import { resolveInvitationFontFamily } from "@/lib/invitation/fonts";
import type { InvitationTextStyle, TextAlignment } from "@/types/invitation";

export interface LocalInkBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export function canvasTextAlign(align: TextAlignment): CanvasTextAlign {
  if (align === "left") return "left";
  if (align === "right") return "right";
  return "center";
}

/**
 * Font shorthand for ctx.font. Size is passed explicitly so the preview and the
 * export can share the same layout maths at different pixel widths.
 */
export function buildCanvasFont(
  style: Pick<InvitationTextStyle, "fontId" | "bold" | "italic">,
  fontPx: number,
  family = resolveInvitationFontFamily(style.fontId),
): string {
  const fontStyle = style.italic ? "italic" : "normal";
  const fontWeight = style.bold ? 700 : 400;
  return `${fontStyle} ${fontWeight} ${fontPx}px ${family}`;
}

/**
 * Ink bounds relative to the text anchor, in canvas pixels. The context should
 * already have the right font and textAlign applied, or pass style so this
 * helper can apply them inside a save/restore.
 */
export function measureInkBox(
  ctx: CanvasRenderingContext2D,
  text: string,
  style: Pick<InvitationTextStyle, "fontId" | "bold" | "italic" | "align">,
  fontPx: number,
  family?: string,
): LocalInkBox {
  ctx.save();
  ctx.font = buildCanvasFont(style, fontPx, family);
  ctx.textAlign = canvasTextAlign(style.align);
  ctx.textBaseline = "alphabetic";
  const metrics = ctx.measureText(text);

  const actualLeft = Math.max(0, metrics.actualBoundingBoxLeft || 0);
  const actualRight = Math.max(0, metrics.actualBoundingBoxRight || 0);
  const actualAscent = Math.max(0, metrics.actualBoundingBoxAscent || 0);
  const actualDescent = Math.max(0, metrics.actualBoundingBoxDescent || 0);

  const fallbackAscent = fontPx * 0.74;
  const fallbackDescent = fontPx * 0.22;
  const hasHorizontalMetrics = actualLeft + actualRight > 0;
  const hasVerticalMetrics = actualAscent + actualDescent > 0;

  let left: number;
  let right: number;

  if (hasHorizontalMetrics) {
    left = -actualLeft;
    right = actualRight;
  } else {
    const advance = metrics.width || fontPx * 0.5;
    if (style.align === "left") {
      left = 0;
      right = advance;
    } else if (style.align === "right") {
      left = -advance;
      right = 0;
    } else {
      left = -advance / 2;
      right = advance / 2;
    }
  }

  // When the browser reports horizontal ink but not vertical ink (rare), keep
  // generous typographic bounds around the baseline.
  const top = hasVerticalMetrics ? -actualAscent : -fallbackAscent - Math.max(0, actualAscent);
  const bottom = hasVerticalMetrics ? actualDescent : fallbackDescent;

  ctx.restore();

  return {
    left,
    top,
    right,
    bottom,
    width: right - left,
    height: bottom - top,
  };
}

export function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const safeRadius = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + safeRadius, y);
  ctx.lineTo(x + width - safeRadius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + safeRadius);
  ctx.lineTo(x + width, y + height - safeRadius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - safeRadius, y + height);
  ctx.lineTo(x + safeRadius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - safeRadius);
  ctx.lineTo(x, y + safeRadius);
  ctx.quadraticCurveTo(x, y, x + safeRadius, y);
  ctx.closePath();
}

/**
 * Hit test in the text's local (unrotated) coordinate space. The preview passes
 * a pointer position already rotated back around the anchor.
 */
export function pointInPaddedBox(
  box: LocalInkBox,
  localX: number,
  localY: number,
  padding: number,
): boolean {
  return (
    localX >= box.left - padding &&
    localX <= box.right + padding &&
    localY >= box.top - padding &&
    localY <= box.bottom + padding
  );
}
