import type { TemplateAsset } from "@/types/invitation";

export const MAX_TEMPLATE_BYTES = 25 * 1024 * 1024;
export const TEMPLATE_ACCEPT = ".jpg,.jpeg,.png,image/jpeg,image/png";

const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png"]);
const IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png"]);

export function createId(prefix = "id"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getFileExtension(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  if (dot < 0) return "";
  return fileName.slice(dot + 1).toLowerCase();
}

export function isSupportedTemplateFile(file: File): boolean {
  const extension = getFileExtension(file.name);
  return IMAGE_EXTENSIONS.has(extension) || IMAGE_MIME_TYPES.has(file.type);
}

export class TemplateLoadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TemplateLoadError";
  }
}

export async function loadTemplateFile(file: File): Promise<TemplateAsset> {
  if (!isSupportedTemplateFile(file)) {
    throw new TemplateLoadError(
      "That file isn't a JPG or PNG. Choose an image template to continue.",
    );
  }

  if (file.size > MAX_TEMPLATE_BYTES) {
    throw new TemplateLoadError(
      "That image is larger than 25 MB. Try a smaller JPG or PNG.",
    );
  }

  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new TemplateLoadError("We couldn't read that image's dimensions.");
    }

    return {
      id: createId("template"),
      fileName: file.name,
      fileSize: file.size,
      width: image.naturalWidth,
      height: image.naturalHeight,
      url,
      image,
    };
  } catch (error) {
    URL.revokeObjectURL(url);
    if (error instanceof TemplateLoadError) throw error;
    throw new TemplateLoadError(
      "We couldn't open that image. It may be damaged or not a real JPG or PNG.",
    );
  }
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image decode failed"));
    image.src = url;
  });
}
