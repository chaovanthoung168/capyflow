import type { GeneratedInvitation } from "@/types/invitation";

export interface ZipProgress {
  percent: number;
}

/**
 * Packages every generated file into a single downloadable archive. Images and
 * PDFs are already compressed, so files are stored without re-deflating.
 */
export async function buildInvitationsZip(
  results: GeneratedInvitation[],
  onProgress?: (progress: ZipProgress) => void,
): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  let fileCount = 0;

  for (const result of results) {
    for (const file of result.files) {
      zip.file(file.fileName, file.blob);
      fileCount += 1;
    }
  }

  if (fileCount === 0) {
    throw new Error("There are no files to package yet.");
  }

  onProgress?.({ percent: 0 });

  return zip.generateAsync(
    { type: "blob", compression: "STORE" },
    (metadata) => {
      onProgress?.({ percent: metadata.percent });
    },
  );
}
