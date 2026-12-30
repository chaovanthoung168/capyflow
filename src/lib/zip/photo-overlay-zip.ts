import type { GeneratedOverlay } from "@/types/logo-overlay";

export interface OverlayZipProgress {
  percent: number;
}

/**
 * Packages every generated photo into one downloadable archive. Images are
 * already compressed, so files are stored without re-deflating.
 */
export async function buildPhotoOverlayZip(
  results: GeneratedOverlay[],
  onProgress?: (progress: OverlayZipProgress) => void,
): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  let fileCount = 0;

  for (const result of results) {
    if (!result.blob) continue;
    zip.file(result.outputName, result.blob);
    fileCount += 1;
  }

  if (fileCount === 0) {
    throw new Error("There are no photos to package yet.");
  }

  onProgress?.({ percent: 0 });

  return zip.generateAsync(
    { type: "blob", compression: "STORE" },
    (metadata) => {
      onProgress?.({ percent: metadata.percent });
    },
  );
}
