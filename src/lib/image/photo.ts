import { createId } from "@/lib/image/template";
import type { LogoAsset } from "@/types/logo-overlay";

export const PHOTO_ACCEPT = ".jpg,.jpeg,.png,image/jpeg,image/png";
export const MAX_PHOTO_BYTES = 25 * 1024 * 1024;
export const MAX_PHOTOS = 500;

export const LOGO_ACCEPT = ".png,.jpg,.jpeg,image/png,image/jpeg";
export const MAX_LOGO_BYTES = 10 * 1024 * 1024;

const PHOTO_EXTENSIONS = new Set(["jpg", "jpeg", "png"]);
const PHOTO_MIME_TYPES = new Set(["image/jpeg", "image/png"]);

function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot < 0 ? "" : fileName.slice(dot + 1).toLowerCase();
}

export function isSupportedPhotoFile(file: File): boolean {
  return (
    PHOTO_EXTENSIONS.has(extensionOf(file.name)) ||
    PHOTO_MIME_TYPES.has(file.type.toLowerCase())
  );
}

export function isSupportedLogoFile(file: File): boolean {
  return (
    PHOTO_EXTENSIONS.has(extensionOf(file.name)) ||
    PHOTO_MIME_TYPES.has(file.type.toLowerCase())
  );
}

export class LogoLoadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LogoLoadError";
  }
}

export async function loadLogoFile(file: File): Promise<LogoAsset> {
  if (!isSupportedLogoFile(file)) {
    throw new LogoLoadError("Use a PNG or JPG image for your logo.");
  }

  if (file.size > MAX_LOGO_BYTES) {
    throw new LogoLoadError(
      "That logo is larger than 10 MB. Try a smaller PNG or JPG.",
    );
  }

  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.decoding = "async";
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("Logo decode failed"));
      element.src = url;
    });

    if (!image.naturalWidth || !image.naturalHeight) {
      throw new LogoLoadError("We couldn't read that logo's dimensions.");
    }

    return {
      id: createId("logo"),
      fileName: file.name,
      fileSize: file.size,
      width: image.naturalWidth,
      height: image.naturalHeight,
      url,
      image,
    };
  } catch (error) {
    URL.revokeObjectURL(url);
    if (error instanceof LogoLoadError) throw error;
    throw new LogoLoadError(
      "We couldn't open that logo. Try a different PNG or JPG file.",
    );
  }
}
