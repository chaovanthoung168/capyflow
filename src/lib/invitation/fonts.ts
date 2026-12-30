import type { BuiltInFontId, CustomFont, InvitationFontId } from "@/types/invitation";

export interface InvitationFontOption {
  id: BuiltInFontId;
  label: string;
  kind: string;
  cssVar: string;
  className: string;
  fallback: string;
}

export const INVITATION_FONTS: InvitationFontOption[] = [
  {
    id: "playfair",
    label: "Playfair Display",
    kind: "Editorial serif",
    cssVar: "--font-playfair",
    className: "font-invite-playfair",
    fallback: "Georgia, serif",
  },
  {
    id: "cormorant",
    label: "Cormorant Garamond",
    kind: "Fine serif",
    cssVar: "--font-cormorant",
    className: "font-invite-cormorant",
    fallback: "Georgia, serif",
  },
  {
    id: "great-vibes",
    label: "Great Vibes",
    kind: "Calligraphy script",
    cssVar: "--font-great-vibes",
    className: "font-invite-great-vibes",
    fallback: "cursive",
  },
  {
    id: "instrument",
    label: "Instrument Sans",
    kind: "Clean sans",
    cssVar: "--font-instrument",
    className: "font-invite-instrument",
    fallback: "Arial, sans-serif",
  },
  {
    id: "bricolage",
    label: "Bricolage Grotesque",
    kind: "Display sans",
    cssVar: "--font-bricolage",
    className: "font-invite-bricolage",
    fallback: "Arial, sans-serif",
  },
];

/* ------------------------------------------------------------------ */
/* User-supplied fonts                                                  */
/* ------------------------------------------------------------------ */

export const CUSTOM_FONT_ACCEPT =
  ".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2";
export const MAX_CUSTOM_FONT_BYTES = 10 * 1024 * 1024;
const CUSTOM_FONT_FALLBACK = "Georgia, serif";
const FONT_EXTENSIONS = new Set(["ttf", "otf", "woff", "woff2"]);
const FONT_MIME_TYPES = new Set([
  "font/ttf",
  "font/otf",
  "font/woff",
  "font/woff2",
  "application/font-woff",
  "application/x-font-ttf",
  "application/x-font-otf",
  "application/x-font-woff",
]);

export class CustomFontError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CustomFontError";
  }
}

interface RegisteredCustomFont {
  family: string;
  face: FontFace;
}

/**
 * Custom fonts live in this module-level registry so the preview, gallery
 * thumbnails, result dialog, and batch exporter can resolve a font id to its
 * FontFace family without threading a font map through every draw call.
 */
const customFontRegistry = new Map<string, RegisteredCustomFont>();
const fontLoadCache = new Map<string, Promise<void>>();
let customFontSequence = 0;

function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot < 0 ? "" : fileName.slice(dot + 1).toLowerCase();
}

export function isSupportedCustomFontFile(file: File): boolean {
  return (
    FONT_EXTENSIONS.has(extensionOf(file.name)) ||
    FONT_MIME_TYPES.has(file.type.toLowerCase())
  );
}

/** Turn "Brittany-Signature_v2.ttf" into a readable label for the font list. */
export function customFontLabel(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  const base = dot > 0 ? fileName.slice(0, dot) : fileName;
  const cleaned = base
    .replace(/[_]+/g, " ")
    .replace(/-+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const label = cleaned || "Custom font";
  return label.length > 36 ? `${label.slice(0, 35).trimEnd()}…` : label;
}

export async function registerCustomFontFile(file: File): Promise<CustomFont> {
  if (!isSupportedCustomFontFile(file)) {
    throw new CustomFontError(
      "Use a TTF, OTF, WOFF, or WOFF2 font file.",
    );
  }

  if (file.size > MAX_CUSTOM_FONT_BYTES) {
    throw new CustomFontError(
      "That font is larger than 10 MB. Try a smaller font file.",
    );
  }

  if (
    typeof window === "undefined" ||
    typeof FontFace === "undefined" ||
    typeof document === "undefined" ||
    !("fonts" in document)
  ) {
    throw new CustomFontError(
      "This browser can't load custom fonts. Try a recent version of Chrome, Edge, Firefox, or Safari.",
    );
  }

  let data: ArrayBuffer;
  try {
    data = await file.arrayBuffer();
  } catch {
    throw new CustomFontError(
      "We couldn't read that font file. Make sure it isn't locked or damaged, then try again.",
    );
  }

  const sequence = customFontSequence + 1;
  const family = `CapyFlow Custom ${sequence}`;
  let face: FontFace;

  try {
    face = new FontFace(family, data, { weight: "400", style: "normal" });
    await face.load();
    document.fonts.add(face);
  } catch {
    throw new CustomFontError(
      "We couldn't read that font. Make sure it's a valid TTF, OTF, WOFF, or WOFF2 file.",
    );
  }

  customFontSequence = sequence;
  const id = `custom-${sequence}`;
  customFontRegistry.set(id, { family, face });

  return {
    id,
    label: customFontLabel(file.name),
    family,
    fileName: file.name,
    fileSize: file.size,
  };
}

export function unregisterCustomFont(id: InvitationFontId) {
  const entry = customFontRegistry.get(id);
  if (!entry) return;

  try {
    document.fonts.delete(entry.face);
  } catch {
    // The face is already gone; nothing else to release.
  }

  customFontRegistry.delete(id);
  for (const key of Array.from(fontLoadCache.keys())) {
    if (key.startsWith(`${id}:`)) fontLoadCache.delete(key);
  }
}

export function clearCustomFontRegistry() {
  for (const id of Array.from(customFontRegistry.keys())) {
    unregisterCustomFont(id);
  }
}

export function getInvitationFont(id: InvitationFontId): InvitationFontOption {
  return INVITATION_FONTS.find((font) => font.id === id) ?? INVITATION_FONTS[0];
}

/**
 * Canvas needs a concrete font-family list. next/font exposes built-in faces
 * through CSS variables; user fonts use the family name registered above.
 */
export function resolveInvitationFontFamily(id: InvitationFontId): string {
  const custom = customFontRegistry.get(id);
  if (custom) return `"${custom.family}", ${CUSTOM_FONT_FALLBACK}`;

  const option = getInvitationFont(id);
  if (typeof window === "undefined") return option.fallback;

  const fromVariable = getComputedStyle(document.documentElement)
    .getPropertyValue(option.cssVar)
    .trim();

  return fromVariable ? `${fromVariable}, ${option.fallback}` : option.fallback;
}

/**
 * Make sure the requested face/weight is ready before drawing to canvas. Canvas
 * falls back to a system face if we draw before a web font has loaded. Promises
 * are cached so a gallery of thumbnails does not repeat the same font request.
 */
export function loadInvitationFont(
  id: InvitationFontId,
  bold = false,
  italic = false,
): Promise<void> {
  // User fonts are fully loaded and added to document.fonts when uploaded.
  if (customFontRegistry.has(id)) return Promise.resolve();

  if (typeof document === "undefined" || !("fonts" in document)) {
    return Promise.resolve();
  }

  const cacheKey = `${id}:${bold ? "700" : "400"}:${italic ? "italic" : "normal"}`;
  const cached = fontLoadCache.get(cacheKey);
  if (cached) return cached;

  const family = resolveInvitationFontFamily(id);
  const shorthand = `${italic ? "italic" : "normal"} ${bold ? 700 : 400} 48px ${family}`;

  const request = document.fonts
    .load(shorthand, "Capybara & Co. 0123456789")
    .then(() => undefined)
    .catch(() => {
      // Synthesised weights / styles are acceptable when a face has no real variant.
    });

  fontLoadCache.set(cacheKey, request);
  return request;
}

export async function preloadInvitationFonts(): Promise<void> {
  await Promise.all(
    INVITATION_FONTS.flatMap((font) => [
      loadInvitationFont(font.id, false, false),
      loadInvitationFont(font.id, true, false),
    ]),
  );
}
