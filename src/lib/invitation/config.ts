import type { ExportFormat, InvitationTextStyle } from "@/types/invitation";

export const DEFAULT_INVITATION_STYLE: InvitationTextStyle = {
  fontId: "playfair",
  fontSize: 0.068,
  color: "#44291c",
  bold: false,
  italic: false,
  align: "center",
  x: 0.5,
  y: 0.62,
  rotation: 0,
  shadow: {
    enabled: false,
    color: "#000000",
    opacity: 0.35,
    blur: 0.012,
    offsetX: 0,
    offsetY: 0.004,
  },
};

export function createDefaultInvitationStyle(): InvitationTextStyle {
  return {
    ...DEFAULT_INVITATION_STYLE,
    shadow: { ...DEFAULT_INVITATION_STYLE.shadow },
  };
}

export const DEFAULT_POSITION = {
  x: DEFAULT_INVITATION_STYLE.x,
  y: DEFAULT_INVITATION_STYLE.y,
  rotation: DEFAULT_INVITATION_STYLE.rotation,
} as const;

export const STYLE_LIMITS = {
  minFontSize: 0.02,
  maxFontSize: 0.16,
  fontSizeStep: 0.002,
  minRotation: -180,
  maxRotation: 180,
  rotationStep: 1,
  minShadowOpacity: 0,
  maxShadowOpacity: 1,
  shadowOpacityStep: 0.05,
  minShadowBlur: 0,
  maxShadowBlur: 0.05,
  shadowBlurStep: 0.002,
  minShadowOffset: -0.04,
  maxShadowOffset: 0.04,
  shadowOffsetStep: 0.002,
} as const;

export const TEXT_COLOR_PRESETS = [
  { name: "Ivory", value: "#fffaee" },
  { name: "Cocoa", value: "#44291c" },
  { name: "Ink", value: "#1f1712" },
  { name: "Gold", value: "#c89b55" },
  { name: "Coral", value: "#e2694b" },
  { name: "Sky", value: "#52a6f1" },
] as const;

export interface ExportFormatOption {
  id: ExportFormat;
  label: string;
  summary: string;
  mimeType: string;
}

export const EXPORT_FORMATS: ExportFormatOption[] = [
  {
    id: "jpg",
    label: "JPG",
    summary: "Small files, easy to share",
    mimeType: "image/jpeg",
  },
  {
    id: "png",
    label: "PNG",
    summary: "Lossless and crisp",
    mimeType: "image/png",
  },
  {
    id: "pdf",
    label: "PDF",
    summary: "One print-ready page",
    mimeType: "application/pdf",
  },
];

export const DEFAULT_FORMATS: ExportFormat[] = ["jpg", "pdf"];

export function getExportFormat(format: ExportFormat): ExportFormatOption {
  return EXPORT_FORMATS.find((option) => option.id === format) ?? EXPORT_FORMATS[0];
}

/** Collapse whitespace and strip control characters from spreadsheet cells. */
export function normalizeGuestName(value: string): string {
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
}

/** ASCII-friendly slug for download file names. */
export function sanitizeFileNamePart(value: string): string {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");

  return slug || "guest";
}

export function buildExportFileName(
  index: number,
  total: number,
  guestName: string,
  format: ExportFormat,
): string {
  const width = Math.max(3, String(total).length);
  const paddedIndex = String(index).padStart(width, "0");
  const slug = sanitizeFileNamePart(guestName);
  return `invitation-${paddedIndex}-${slug}.${format}`;
}

export function normalizeHexColor(value: string, fallback = "#000000"): string {
  const trimmed = value.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-f]{3}$/.test(trimmed)) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`;
  }
  return fallback;
}

export function hexToRgba(hex: string, alpha: number): string {
  const normalized = normalizeHexColor(hex).slice(1);
  const red = Number.parseInt(normalized.slice(0, 2), 16);
  const green = Number.parseInt(normalized.slice(2, 4), 16);
  const blue = Number.parseInt(normalized.slice(4, 6), 16);
  const safeAlpha = Math.min(1, Math.max(0, alpha));
  return `rgba(${red}, ${green}, ${blue}, ${safeAlpha})`;
}
