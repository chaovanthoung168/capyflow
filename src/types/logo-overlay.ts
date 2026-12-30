export type LogoAnchor =
  | "top-left"
  | "top-center"
  | "top-right"
  | "middle-left"
  | "center"
  | "middle-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export type LogoRow = "top" | "middle" | "bottom";
export type LogoColumn = "left" | "center" | "right";

export interface LogoSettings {
  anchor: LogoAnchor;
  /**
   * Optional manual position, stored as the logo's normalized center (0–1 on
   * each axis). Set by dragging the logo on the preview; picking an anchor
   * preset clears it. When present it takes priority over anchor and margins.
   */
  freePosition: { x: number; y: number } | null;
  /** Logo width as a ratio of each photo's width. */
  width: number;
  /** Logo height as a ratio of each photo's height, used when lockAspect is off. */
  height: number;
  /** When on, height follows the logo image's own proportions. */
  lockAspect: boolean;
  /** 0–1 */
  opacity: number;
  /** Rotation in degrees around the logo's center. */
  rotation: number;
  /** Horizontal margin as a ratio of each photo's width. */
  marginX: number;
  /** Vertical margin as a ratio of each photo's height. */
  marginY: number;
}

export interface PhotoAsset {
  id: string;
  fileName: string;
  fileSize: number;
  /** Object URL kept alive until the photo is removed or the workspace is cleared. */
  url: string;
}

export interface LogoAsset {
  id: string;
  fileName: string;
  fileSize: number;
  width: number;
  height: number;
  url: string;
  image: HTMLImageElement;
}

export type OverlayExportFormat = "jpg" | "png";

export interface GeneratedOverlay {
  id: string;
  /** 1-based position in the batch. */
  index: number;
  sourceName: string;
  outputName: string;
  format: OverlayExportFormat;
  blob?: Blob;
  size?: number;
  error?: string;
}
