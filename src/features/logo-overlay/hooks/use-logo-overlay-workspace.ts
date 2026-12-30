"use client";

import * as React from "react";

import { downloadBlob } from "@/lib/download";
import { createDefaultLogoSettings } from "@/lib/logo-overlay/config";
import {
  generateLogoOverlayBatch,
  type OverlayProgress,
} from "@/lib/image/generate-logo-overlay";
import {
  MAX_PHOTO_BYTES,
  MAX_PHOTOS,
  isSupportedPhotoFile,
  loadLogoFile,
} from "@/lib/image/photo";
import { createId } from "@/lib/image/template";
import { buildPhotoOverlayZip } from "@/lib/zip/photo-overlay-zip";
import type {
  GeneratedOverlay,
  LogoAsset,
  LogoSettings,
  OverlayExportFormat,
  PhotoAsset,
} from "@/types/logo-overlay";

export interface OverlayZipState {
  status: "idle" | "packaging" | "error";
  percent: number;
  error?: string;
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export function useLogoOverlayWorkspace() {
  /* ------------------------------ Photos ------------------------------ */
  const [photos, setPhotos] = React.useState<PhotoAsset[]>([]);
  const [photoError, setPhotoError] = React.useState<string | null>(null);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = React.useState(0);

  /* ------------------------------- Logo ------------------------------- */
  const [logo, setLogo] = React.useState<LogoAsset | null>(null);
  const [logoLoading, setLogoLoading] = React.useState(false);
  const [logoError, setLogoError] = React.useState<string | null>(null);
  const logoRequestRef = React.useRef(0);

  /* ------------------------------ Settings ----------------------------- */
  const [settings, setSettings] = React.useState<LogoSettings>(createDefaultLogoSettings);
  const [format, setFormatState] = React.useState<OverlayExportFormat>("jpg");

  /* ------------------------------- Output ------------------------------ */
  const [results, setResults] = React.useState<GeneratedOverlay[]>([]);
  const [generatedKey, setGeneratedKey] = React.useState<string | null>(null);
  const [staleNotice, setStaleNotice] = React.useState(false);
  const [runMessage, setRunMessage] = React.useState<string | null>(null);
  const [progress, setProgress] = React.useState<OverlayProgress | null>(null);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [isCancelling, setIsCancelling] = React.useState(false);
  const [zipState, setZipState] = React.useState<OverlayZipState>({
    status: "idle",
    percent: 0,
  });
  const [hasDownloaded, setHasDownloaded] = React.useState(false);
  const abortRef = React.useRef<AbortController | null>(null);
  const generationIdRef = React.useRef(0);
  const generatedKeyRef = React.useRef<string | null>(null);

  /* ------------------------------ Derived ----------------------------- */
  const safePhotoIndex =
    photos.length === 0 ? 0 : Math.min(selectedPhotoIndex, photos.length - 1);
  const selectedPhoto = photos[safePhotoIndex] ?? null;

  const photoKey = React.useMemo(
    () => photos.map((photo) => photo.id).join("|"),
    [photos],
  );

  const renderKey = React.useMemo(
    () =>
      JSON.stringify({
        p: photos.map((photo) => photo.id),
        l: logo?.id ?? null,
        s: settings,
        f: format,
      }),
    [photos, logo?.id, settings, format],
  );

  const isPackaging = zipState.status === "packaging";
  const isLocked = isGenerating || isPackaging;
  const canGenerate = photos.length > 0 && Boolean(logo) && !isGenerating;

  /* ------------------------- Result invalidation ---------------------- */
  const invalidateResults = React.useCallback(() => {
    if (generatedKeyRef.current === null && abortRef.current === null) return;

    const hadCompletedResults = generatedKeyRef.current !== null;

    generationIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;

    setIsGenerating(false);
    setIsCancelling(false);
    setProgress(null);
    setResults([]);
    generatedKeyRef.current = null;
    setGeneratedKey(null);
    setHasDownloaded(false);
    setZipState({ status: "idle", percent: 0 });
    setRunMessage(null);
    if (hadCompletedResults) setStaleNotice(true);
  }, []);

  /* ------------------------------- Photos ----------------------------- */
  const addPhotos = React.useCallback(
    (files: File[]) => {
      if (files.length === 0) return;

      const created: PhotoAsset[] = [];
      let unsupported = 0;
      let tooLarge = 0;
      let overflow = 0;

      for (const file of files) {
        if (!isSupportedPhotoFile(file)) {
          unsupported += 1;
          continue;
        }
        if (file.size > MAX_PHOTO_BYTES) {
          tooLarge += 1;
          continue;
        }
        if (photos.length + created.length >= MAX_PHOTOS) {
          overflow += 1;
          continue;
        }
        created.push({
          id: createId("photo"),
          fileName: file.name,
          fileSize: file.size,
          url: URL.createObjectURL(file),
        });
      }

      const skipped: string[] = [];
      if (unsupported > 0) {
        skipped.push(
          `${unsupported} ${unsupported === 1 ? "file was" : "files were"} not JPG or PNG`,
        );
      }
      if (tooLarge > 0) {
        skipped.push(
          `${tooLarge} ${tooLarge === 1 ? "file was" : "files were"} larger than 25 MB`,
        );
      }
      if (overflow > 0) {
        skipped.push(`the ${MAX_PHOTOS}-photo limit was reached`);
      }
      setPhotoError(
        skipped.length > 0 ? `Some files were skipped: ${skipped.join("; ")}.` : null,
      );

      if (created.length > 0) {
        invalidateResults();
        setPhotos((previous) => [...previous, ...created]);
        if (photos.length === 0) setSelectedPhotoIndex(0);
      }
    },
    [photos.length, invalidateResults],
  );

  const removePhoto = React.useCallback(
    (id: string) => {
      const target = photos.find((photo) => photo.id === id);
      if (!target) return;

      invalidateResults();
      URL.revokeObjectURL(target.url);

      const removedIndex = photos.findIndex((photo) => photo.id === id);
      const remaining = photos.filter((photo) => photo.id !== id);
      setPhotos(remaining);
      setSelectedPhotoIndex((current) => {
        if (remaining.length === 0) return 0;
        if (current > removedIndex) return Math.min(current - 1, remaining.length - 1);
        return Math.min(current, remaining.length - 1);
      });
    },
    [photos, invalidateResults],
  );

  const clearPhotos = React.useCallback(() => {
    if (photos.length === 0) return;
    invalidateResults();
    for (const photo of photos) URL.revokeObjectURL(photo.url);
    setPhotos([]);
    setSelectedPhotoIndex(0);
    setPhotoError(null);
  }, [photos, invalidateResults]);

  const selectPhoto = React.useCallback(
    (index: number) => {
      if (photos.length === 0) return;
      setSelectedPhotoIndex(Math.min(Math.max(index, 0), photos.length - 1));
    },
    [photos.length],
  );

  const showPreviousPhoto = React.useCallback(() => {
    if (photos.length === 0) return;
    setSelectedPhotoIndex((current) => {
      const safe = Math.min(current, photos.length - 1);
      return (safe - 1 + photos.length) % photos.length;
    });
  }, [photos.length]);

  const showNextPhoto = React.useCallback(() => {
    if (photos.length === 0) return;
    setSelectedPhotoIndex((current) => {
      const safe = Math.min(current, photos.length - 1);
      return (safe + 1) % photos.length;
    });
  }, [photos.length]);

  /* -------------------------------- Logo ------------------------------ */
  const loadLogo = React.useCallback(
    async (file: File) => {
      const requestId = logoRequestRef.current + 1;
      logoRequestRef.current = requestId;
      setLogoError(null);
      setLogoLoading(true);

      try {
        const asset = await loadLogoFile(file);
        if (logoRequestRef.current !== requestId) {
          URL.revokeObjectURL(asset.url);
          return;
        }

        invalidateResults();
        const previousUrl = logo?.url;
        setLogo(asset);
        if (previousUrl) URL.revokeObjectURL(previousUrl);
      } catch (error) {
        if (logoRequestRef.current === requestId) {
          setLogoError(errorMessage(error, "We couldn't open that logo."));
        }
      } finally {
        if (logoRequestRef.current === requestId) setLogoLoading(false);
      }
    },
    [invalidateResults, logo],
  );

  const removeLogo = React.useCallback(() => {
    logoRequestRef.current += 1;
    setLogoLoading(false);
    setLogoError(null);
    if (logo) URL.revokeObjectURL(logo.url);
    setLogo(null);
    invalidateResults();
  }, [logo, invalidateResults]);

  /* ------------------------------ Settings ---------------------------- */
  const updateSettings = React.useCallback(
    (patch: Partial<LogoSettings>) => {
      invalidateResults();
      setSettings((current) => ({ ...current, ...patch }));
    },
    [invalidateResults],
  );

  const resetSettings = React.useCallback(() => {
    invalidateResults();
    setSettings(createDefaultLogoSettings());
  }, [invalidateResults]);

  const setFormat = React.useCallback(
    (next: OverlayExportFormat) => {
      if (next === format) return;
      invalidateResults();
      setFormatState(next);
    },
    [format, invalidateResults],
  );

  /* ------------------------------ Generate ---------------------------- */
  const generate = React.useCallback(async () => {
    if (!logo || photos.length === 0 || isGenerating) return;

    const requestId = generationIdRef.current + 1;
    generationIdRef.current = requestId;

    const controller = new AbortController();
    abortRef.current = controller;

    const snapshot = {
      photos: [...photos],
      logo,
      settings: { ...settings },
      format,
      key: renderKey,
    };
    const total = snapshot.photos.length;

    setIsGenerating(true);
    setIsCancelling(false);
    setProgress({
      done: 0,
      total,
      currentName: snapshot.photos[0]?.fileName ?? "",
    });
    setResults([]);
    generatedKeyRef.current = null;
    setGeneratedKey(null);
    setStaleNotice(false);
    setRunMessage(null);
    setHasDownloaded(false);
    setZipState({ status: "idle", percent: 0 });

    try {
      const outcome = await generateLogoOverlayBatch({
        photos: snapshot.photos,
        logo: snapshot.logo,
        settings: snapshot.settings,
        format: snapshot.format,
        signal: controller.signal,
        onProgress: (nextProgress) => {
          if (generationIdRef.current === requestId) setProgress(nextProgress);
        },
      });

      if (generationIdRef.current !== requestId) return;

      if (outcome.results.length > 0) {
        setResults(outcome.results);
        generatedKeyRef.current = snapshot.key;
        setGeneratedKey(snapshot.key);
        setHasDownloaded(false);
      } else {
        setResults([]);
        generatedKeyRef.current = null;
        setGeneratedKey(null);
      }

      if (outcome.cancelled) {
        setRunMessage(
          outcome.results.length > 0
            ? `Stopped after ${outcome.results.length} of ${total} ${total === 1 ? "photo" : "photos"}. The photos finished so far are ready below.`
            : "Processing stopped before any photos were finished.",
        );
      } else {
        const failed = outcome.results.filter((result) => result.error || !result.blob).length;
        if (failed > 0) {
          setRunMessage(
            `${failed} of ${total} ${total === 1 ? "photo" : "photos"} couldn't be processed. The rest are ready below.`,
          );
        }
      }
    } catch (error) {
      if (generationIdRef.current !== requestId) return;
      setResults([]);
      generatedKeyRef.current = null;
      setGeneratedKey(null);
      setRunMessage(
        errorMessage(
          error,
          "We couldn't process the photos. Close some tabs or try a smaller batch.",
        ),
      );
    } finally {
      if (generationIdRef.current === requestId) {
        setIsGenerating(false);
        setIsCancelling(false);
        setProgress(null);
        abortRef.current = null;
      }
    }
  }, [logo, photos, settings, format, renderKey, isGenerating]);

  const cancelGeneration = React.useCallback(() => {
    if (!abortRef.current) return;
    setIsCancelling(true);
    abortRef.current.abort();
  }, []);

  /* ------------------------------ Downloads --------------------------- */
  const downloadSingle = React.useCallback((result: GeneratedOverlay) => {
    if (!result.blob) return;
    downloadBlob(result.blob, result.outputName);
    setHasDownloaded(true);
  }, []);

  const downloadZip = React.useCallback(async () => {
    if (results.length === 0 || zipState.status === "packaging") return;

    const snapshot = results;
    setZipState({ status: "packaging", percent: 0 });
    setRunMessage(null);

    try {
      const blob = await buildPhotoOverlayZip(snapshot, ({ percent }) => {
        setZipState({ status: "packaging", percent });
      });
      const count = snapshot.filter((result) => result.blob).length;
      downloadBlob(blob, `capyflow-logo-overlay-${count}-photos.zip`);
      setHasDownloaded(true);
      setZipState({ status: "idle", percent: 0 });
    } catch (error) {
      setZipState({
        status: "error",
        percent: 0,
        error: errorMessage(error, "We couldn't build the ZIP archive. Try again."),
      });
    }
  }, [results, zipState.status]);

  const clearResults = React.useCallback(() => {
    if (isGenerating || zipState.status === "packaging") return;
    setResults([]);
    generatedKeyRef.current = null;
    setGeneratedKey(null);
    setStaleNotice(false);
    setRunMessage(null);
    setHasDownloaded(false);
    setZipState({ status: "idle", percent: 0 });
  }, [isGenerating, zipState.status]);

  /* --------------------------- Clear workspace ------------------------ */
  const clearWorkspace = React.useCallback(() => {
    logoRequestRef.current += 1;
    generationIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;

    for (const photo of photos) URL.revokeObjectURL(photo.url);
    if (logo) URL.revokeObjectURL(logo.url);

    setPhotos([]);
    setPhotoError(null);
    setSelectedPhotoIndex(0);

    setLogo(null);
    setLogoLoading(false);
    setLogoError(null);

    setSettings(createDefaultLogoSettings());
    setFormatState("jpg");

    setResults([]);
    generatedKeyRef.current = null;
    setGeneratedKey(null);
    setStaleNotice(false);
    setRunMessage(null);
    setProgress(null);
    setIsGenerating(false);
    setIsCancelling(false);
    setZipState({ status: "idle", percent: 0 });
    setHasDownloaded(false);
  }, [photos, logo]);

  const hasWorkspaceContent = Boolean(
    photos.length > 0 ||
      logo ||
      results.length > 0 ||
      photoError ||
      logoError,
  );

  return {
    // photos
    photos,
    photoError,
    photoKey,
    selectedPhotoIndex: safePhotoIndex,
    selectedPhoto,
    addPhotos,
    removePhoto,
    clearPhotos,
    selectPhoto,
    showPreviousPhoto,
    showNextPhoto,
    // logo
    logo,
    logoLoading,
    logoError,
    loadLogo,
    removeLogo,
    // settings
    settings,
    format,
    updateSettings,
    resetSettings,
    setFormat,
    // generation
    results,
    generatedKey,
    staleNotice,
    runMessage,
    progress,
    isGenerating,
    isCancelling,
    isPackaging,
    isLocked,
    canGenerate,
    generate,
    cancelGeneration,
    // downloads
    zipState,
    hasDownloaded,
    downloadSingle,
    downloadZip,
    clearResults,
    clearWorkspace,
    hasWorkspaceContent,
  };
}

export type LogoOverlayWorkspace = ReturnType<typeof useLogoOverlayWorkspace>;
