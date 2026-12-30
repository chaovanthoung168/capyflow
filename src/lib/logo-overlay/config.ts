import type {
  LogoAnchor,
  LogoColumn,
  LogoRow,
  LogoSettings,
  OverlayExportFormat,
} from "@/types/logo-overlay";

export const LOGO_ANCHORS: Array<{
  id: LogoAnchor;
  label: string;
  row: LogoRow;
  column: LogoColumn;
}> = [
  { id: "top-left", label: "Top left", row: "top", column: "left" },
  { id: "top-center", label: "Top center", row: "top", column: "center" },
  { id: "top-right", label: "Top right", row: "top", column: "right" },
  { id: "middle-left", label: "Middle left", row: "middle", column: "left" },
  { id: "center", label: "Center", row: "middle", column: "center" },
  { id: "middle-right", label: "Middle right", row: "middle", column: "right" },
  { id: "bottom-left", label: "Bottom left", row: "bottom", column: "left" },
  { id: "bottom-center", label: "Bottom center", row: "bottom", column: "center" },
  { id: "bottom-right", label: "Bottom right", row: "bottom", column: "right" },
];

export const DEFAULT_LOGO_SETTINGS: LogoSettings = {
  anchor: "bottom-right",
  freePosition: null,
  width: 0.18,
  height: 0.14,
  lockAspect: true,
  opacity: 1,
  rotation: 0,
  marginX: 0.04,
  marginY: 0.04,
};

export function createDefaultLogoSettings(): LogoSettings {
  return { ...DEFAULT_LOGO_SETTINGS };
}

export function getLogoAnchor(anchor: LogoAnchor) {
  return LOGO_ANCHORS.find((option) => option.id === anchor) ?? LOGO_ANCHORS[8];
}

export const LOGO_SETTINGS_LIMITS = {
  minWidth: 0.04,
  maxWidth: 0.7,
  sizeStep: 0.01,
  minHeight: 0.04,
  maxHeight: 0.9,
  minOpacity: 0.05,
  maxOpacity: 1,
  opacityStep: 0.01,
  minRotation: -180,
  maxRotation: 180,
  rotationStep: 1,
  minMargin: 0,
  maxMargin: 0.3,
  marginStep: 0.01,
} as const;

export interface OverlayFormatOption {
  id: OverlayExportFormat;
  label: string;
  summary: string;
  mimeType: string;
}

export const OVERLAY_FORMATS: OverlayFormatOption[] = [
  {
    id: "jpg",
    label: "JPG",
    summary: "Small files, easy to share",
    mimeType: "image/jpeg",
  },
  {
    id: "png",
    label: "PNG",
    summary: "Lossless, keeps transparency",
    mimeType: "image/png",
  },
];

export function getOverlayFormat(format: OverlayExportFormat): OverlayFormatOption {
  return OVERLAY_FORMATS.find((option) => option.id === format) ?? OVERLAY_FORMATS[0];
}
