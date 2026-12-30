export type BuiltInFontId =
  | "playfair"
  | "cormorant"
  | "great-vibes"
  | "instrument"
  | "bricolage";

/** Built-in ids above, or a registered custom font id such as "custom-1". */
export type InvitationFontId = string;

export interface CustomFont {
  id: InvitationFontId;
  label: string;
  family: string;
  fileName: string;
  fileSize: number;
}

export type TextAlignment = "left" | "center" | "right";

export interface InvitationShadow {
  enabled: boolean;
  color: string;
  opacity: number;
  /** All shadow distances are ratios of the template width so exports stay in proportion. */
  blur: number;
  offsetX: number;
  offsetY: number;
}

export interface InvitationTextStyle {
  fontId: InvitationFontId;
  /** Font size as a ratio of template width (e.g. 0.064 = 6.4% of width). */
  fontSize: number;
  color: string;
  bold: boolean;
  italic: boolean;
  align: TextAlignment;
  /** Anchor position as ratios of template width and height (0–1). */
  x: number;
  y: number;
  /** Rotation in degrees. */
  rotation: number;
  shadow: InvitationShadow;
}

/** Whether style edits target the shared look or one selected invitation. */
export type EditScope = "all" | "guest";

/** Full per-guest style overrides keyed by zero-based guest index. */
export type GuestStyleMap = Record<number, InvitationTextStyle>;

export type ExportFormat = "jpg" | "png" | "pdf";

export interface TemplateAsset {
  id: string;
  fileName: string;
  fileSize: number;
  width: number;
  height: number;
  /** Object URL kept alive for the lifetime of the asset. */
  url: string;
  image: HTMLImageElement;
}

export interface GeneratedFile {
  format: ExportFormat;
  blob: Blob;
  fileName: string;
  size: number;
}

export interface GeneratedInvitation {
  id: string;
  /** 1-based row position in the guest list. */
  index: number;
  guestName: string;
  files: GeneratedFile[];
  error?: string;
}

export interface GenerationSnapshot {
  template: TemplateAsset;
  style: InvitationTextStyle;
  formats: ExportFormat[];
}
