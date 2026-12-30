import { drawPhotoWithLogo } from "@/lib/canvas/draw-logo";
import { loadImageFromUrl } from "@/lib/image/load-image";
import { createId } from "@/lib/image/template";
import type {
  GeneratedOverlay,
  LogoAsset,
  LogoSettings,
  OverlayExportFormat,
  PhotoAsset,
} from "@/types/logo-overlay";

export interface OverlayProgress {
  done: number;
  total: number;
  currentName: string;
}

export interface GenerateOverlayOptions {
  photos: PhotoAsset[];
  logo: LogoAsset;
  settings: LogoSettings;
  format: OverlayExportFormat;
  signal: AbortSignal;
  onProgress?: (progress: OverlayProgress) => void;
}

export interface GenerateOverlayResult {
  results: GeneratedOverlay[];
  cancelled: boolean;
}

const QUALITY: Record<OverlayExportFormat, number | undefined> = {
  jpg: 0.92,
  png: undefined,
};

const MIME: Record<OverlayExportFormat, string> = {
  jpg: "image/jpeg",
  png: "image/png",
};

function slugifyBaseName(fileName: string): string {
  const withoutExtension = fileName.replace(/\.[^.]+$/, "");
  const slug = withoutExtension
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 42)
    .replace(/-+$/g, "");
  return slug || "photo";
}

export function buildOverlayFileName(
  index: number,
  total: number,
  sourceName: string,
  format: OverlayExportFormat,
): string {
  const width = Math.max(3, String(Math.max(total, index)).length);
  const padded = String(index).padStart(width, "0");
  return `${padded}-${slugifyBaseName(sourceName)}-with-logo.${format}`;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number | undefined,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error(`Could not encode ${mimeType} output.`));
      },
      mimeType,
      quality,
    );
  });
}

function yieldToBrowser(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

/**
 * Stamps the logo onto every photo in one sequential pass. Photos are decoded
 * one at a time and rendered through a single reused canvas, then released
 * before moving on, so large batches stay light on memory. Cancellation and
 * progress stay responsive because the loop yields periodically.
 */
export async function generateLogoOverlayBatch(
  options: GenerateOverlayOptions,
): Promise<GenerateOverlayResult> {
  const { photos, logo, settings, format, signal, onProgress } = options;
  const results: GeneratedOverlay[] = [];
  const total = photos.length;

  if (total === 0) return { results, cancelled: false };

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Your browser couldn't prepare a canvas for export.");
  }

  const outputFormat = format;
  let lastYieldAt = performance.now();

  for (let position = 0; position < total; position += 1) {
    if (signal.aborted) return { results, cancelled: true };

    const photo = photos[position];
    const index = position + 1;
    const outputName = buildOverlayFileName(
      index,
      total,
      photo.fileName,
      outputFormat,
    );

    try {
      const image = await loadImageFromUrl(photo.url);
      if (signal.aborted) return { results, cancelled: true };

      const width = image.naturalWidth;
      const height = image.naturalHeight;
      if (!width || !height) {
        throw new Error("Photo has no readable dimensions.");
      }

      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;

      drawPhotoWithLogo(
        ctx,
        image,
        logo.image,
        width,
        height,
        settings,
        outputFormat === "jpg" ? { background: "#ffffff" } : undefined,
      );

      const blob = await canvasToBlob(canvas, MIME[outputFormat], QUALITY[outputFormat]);

      results.push({
        id: createId("overlay"),
        index,
        sourceName: photo.fileName,
        outputName,
        format: outputFormat,
        blob,
        size: blob.size,
      });
    } catch (error) {
      results.push({
        id: createId("overlay"),
        index,
        sourceName: photo.fileName,
        outputName,
        format: outputFormat,
        error:
          error instanceof Error
            ? error.message
            : "We couldn't process this photo.",
      });
    }

    onProgress?.({ done: index, total, currentName: photo.fileName });

    const now = performance.now();
    if (now - lastYieldAt > 16) {
      await yieldToBrowser();
      lastYieldAt = performance.now();
    }
  }

  return { results, cancelled: signal.aborted };
}
