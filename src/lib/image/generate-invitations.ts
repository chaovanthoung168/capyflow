import { drawInvitation } from "@/lib/canvas/draw-invitation";
import { buildExportFileName } from "@/lib/invitation/config";
import { loadInvitationFont } from "@/lib/invitation/fonts";
import { canvasToPdfBlob } from "@/lib/pdf/invitation-pdf";
import { createId } from "@/lib/image/template";
import type {
  ExportFormat,
  GeneratedFile,
  GeneratedInvitation,
  GuestStyleMap,
  InvitationTextStyle,
  TemplateAsset,
} from "@/types/invitation";

export interface GenerateProgress {
  done: number;
  total: number;
  currentName: string;
}

export interface GenerateInvitationsOptions {
  template: TemplateAsset;
  /** Shared style used by every guest without an override. */
  style: InvitationTextStyle;
  /** Optional full per-guest styles keyed by zero-based guest index. */
  guestStyles?: GuestStyleMap;
  guests: string[];
  formats: ExportFormat[];
  signal: AbortSignal;
  onProgress?: (progress: GenerateProgress) => void;
}

export interface GenerateInvitationsResult {
  results: GeneratedInvitation[];
  cancelled: boolean;
}

const JPG_QUALITY = 0.92;

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number,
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
 * Renders one invitation per guest, one file per selected format. Work happens
 * sequentially on a single reused canvas; the loop yields to the main thread
 * between rows so progress and cancellation stay responsive.
 */
export async function generateInvitationBatch(
  options: GenerateInvitationsOptions,
): Promise<GenerateInvitationsResult> {
  const { template, style, guestStyles, guests, formats, signal, onProgress } = options;
  const results: GeneratedInvitation[] = [];
  const total = guests.length;
  const orderedFormats = (["jpg", "png", "pdf"] as ExportFormat[]).filter((format) =>
    formats.includes(format),
  );

  if (total === 0 || orderedFormats.length === 0) {
    return { results, cancelled: false };
  }

  // Make sure every typeface used by shared or per-guest styling is ready.
  const facesToLoad = new Map<string, InvitationTextStyle>();
  const registerFace = (candidate: InvitationTextStyle) => {
    facesToLoad.set(
      `${candidate.fontId}:${candidate.bold ? "700" : "400"}:${candidate.italic ? "italic" : "normal"}`,
      candidate,
    );
  };
  registerFace(style);
  for (const customStyle of Object.values(guestStyles ?? {})) registerFace(customStyle);
  await Promise.all(
    Array.from(facesToLoad.values()).map((face) =>
      loadInvitationFont(face.fontId, face.bold, face.italic),
    ),
  );

  const canvas = document.createElement("canvas");
  canvas.width = template.width;
  canvas.height = template.height;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Your browser couldn't prepare a canvas for export.");
  }

  const wantsPng = orderedFormats.includes("png");
  const wantsOpaque = orderedFormats.includes("jpg") || orderedFormats.includes("pdf");
  let lastYieldAt = performance.now();

  for (let position = 0; position < total; position += 1) {
    if (signal.aborted) {
      return { results, cancelled: true };
    }

    const guestName = guests[position];
    const index = position + 1;
    const guestStyle = guestStyles?.[position] ?? style;

    try {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      drawInvitation(ctx, template.image, template.width, template.height, {
        guestName,
        style: guestStyle,
      });
      ctx.restore();

      const files: GeneratedFile[] = [];

      if (wantsPng) {
        const blob = await canvasToBlob(canvas, "image/png");
        files.push({
          format: "png",
          blob,
          size: blob.size,
          fileName: buildExportFileName(index, total, guestName, "png"),
        });
      }

      if (wantsOpaque) {
        // Place a white backdrop behind any transparent template pixels so JPG
        // and PDF outputs never show black or checkerboard gaps.
        ctx.save();
        ctx.globalCompositeOperation = "destination-over";
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, template.width, template.height);
        ctx.restore();
      }

      if (orderedFormats.includes("jpg")) {
        const blob = await canvasToBlob(canvas, "image/jpeg", JPG_QUALITY);
        files.push({
          format: "jpg",
          blob,
          size: blob.size,
          fileName: buildExportFileName(index, total, guestName, "jpg"),
        });
      }

      if (orderedFormats.includes("pdf")) {
        const blob = await canvasToPdfBlob(canvas);
        files.push({
          format: "pdf",
          blob,
          size: blob.size,
          fileName: buildExportFileName(index, total, guestName, "pdf"),
        });
      }

      const orderedFiles = orderedFormats
        .map((format) => files.find((file) => file.format === format))
        .filter((file): file is GeneratedFile => Boolean(file));

      results.push({
        id: createId("invitation"),
        index,
        guestName,
        files: orderedFiles,
      });
    } catch (error) {
      results.push({
        id: createId("invitation"),
        index,
        guestName,
        files: [],
        error:
          error instanceof Error
            ? error.message
            : "Something went wrong while rendering this invitation.",
      });
    }

    onProgress?.({ done: index, total, currentName: guestName });

    const now = performance.now();
    if (now - lastYieldAt > 16) {
      await yieldToBrowser();
      lastYieldAt = performance.now();
    }
  }

  return { results, cancelled: signal.aborted };
}
