"use client";

import * as React from "react";

import { detectNameColumn, deriveSheet } from "@/lib/excel/sheet";
import { parseSpreadsheetFile } from "@/lib/excel/parse-spreadsheet";
import { downloadBlob } from "@/lib/download";
import {
  DEFAULT_FORMATS,
  DEFAULT_INVITATION_STYLE,
  DEFAULT_POSITION,
  createDefaultInvitationStyle,
} from "@/lib/invitation/config";
import {
  clearCustomFontRegistry,
  registerCustomFontFile,
  unregisterCustomFont,
} from "@/lib/invitation/fonts";
import {
  generateInvitationBatch,
  type GenerateProgress,
} from "@/lib/image/generate-invitations";
import { loadTemplateFile } from "@/lib/image/template";
import { buildInvitationsZip } from "@/lib/zip/invitations-zip";
import type {
  CustomFont,
  EditScope,
  ExportFormat,
  GeneratedFile,
  GeneratedInvitation,
  GuestStyleMap,
  InvitationShadow,
  InvitationTextStyle,
  TemplateAsset,
} from "@/types/invitation";
import type { RawSheet } from "@/types/spreadsheet";

const EMPTY_GUESTS: string[] = [];
const EMPTY_GUEST_STYLES: GuestStyleMap = {};
const FORMAT_ORDER: ExportFormat[] = ["jpg", "png", "pdf"];

export interface ZipState {
  status: "idle" | "packaging" | "error";
  percent: number;
  error?: string;
}

function cloneStyle(style: InvitationTextStyle): InvitationTextStyle {
  return { ...style, shadow: { ...style.shadow } };
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export function useInvitationWorkspace() {
  /* ----------------------------- Template ----------------------------- */
  const [template, setTemplate] = React.useState<TemplateAsset | null>(null);
  const [templateLoading, setTemplateLoading] = React.useState(false);
  const [templateError, setTemplateError] = React.useState<string | null>(null);
  const templateRequestRef = React.useRef(0);

  /* ---------------------------- Guest list ---------------------------- */
  const [rawSheet, setRawSheet] = React.useState<RawSheet | null>(null);
  const [hasHeader, setHasHeaderState] = React.useState(true);
  const [columnIndex, setColumnIndex] = React.useState<number | null>(null);
  const [dataLoading, setDataLoading] = React.useState(false);
  const [pendingFileName, setPendingFileName] = React.useState<string | null>(null);
  const [dataError, setDataError] = React.useState<string | null>(null);
  const dataRequestRef = React.useRef(0);

  /* --------------------------- Text styling --------------------------- */
  const [style, setStyle] = React.useState<InvitationTextStyle>(
    createDefaultInvitationStyle,
  );
  /** Full style copies for guests that have been edited on their own. */
  const [guestStyles, setGuestStyles] = React.useState<GuestStyleMap>(EMPTY_GUEST_STYLES);
  const [editScope, setEditScopeState] = React.useState<EditScope>("all");
  const [selectedGuestIndex, setSelectedGuestIndex] = React.useState(0);
  const [formats, setFormats] = React.useState<ExportFormat[]>(DEFAULT_FORMATS);
  /** User-uploaded typefaces available alongside the built-in set. */
  const [customFonts, setCustomFonts] = React.useState<CustomFont[]>([]);
  const [customFontLoading, setCustomFontLoading] = React.useState(false);
  const [customFontError, setCustomFontError] = React.useState<string | null>(null);
  const fontRequestRef = React.useRef(0);

  /* ------------------------------ Output ------------------------------ */
  const [results, setResults] = React.useState<GeneratedInvitation[]>([]);
  const [generatedKey, setGeneratedKey] = React.useState<string | null>(null);
  const [staleNotice, setStaleNotice] = React.useState(false);
  const [runMessage, setRunMessage] = React.useState<string | null>(null);
  const [progress, setProgress] = React.useState<GenerateProgress | null>(null);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [isCancelling, setIsCancelling] = React.useState(false);
  const [zipState, setZipState] = React.useState<ZipState>({
    status: "idle",
    percent: 0,
  });
  const [hasDownloaded, setHasDownloaded] = React.useState(false);
  const abortRef = React.useRef<AbortController | null>(null);
  const generationIdRef = React.useRef(0);
  const generatedKeyRef = React.useRef<string | null>(null);

  /* ------------------------------ Derived ----------------------------- */
  const derived = React.useMemo(
    () => (rawSheet ? deriveSheet(rawSheet, hasHeader) : null),
    [rawSheet, hasHeader],
  );

  const activeColumn =
    derived && columnIndex != null ? (derived.columns[columnIndex] ?? null) : null;

  const guests = activeColumn?.values ?? EMPTY_GUESTS;

  const safeGuestIndex =
    guests.length === 0 ? 0 : Math.min(selectedGuestIndex, guests.length - 1);
  const selectedGuest = guests[safeGuestIndex] ?? null;

  const activeScope: EditScope = guests.length > 0 ? editScope : "all";
  const selectedOverride = guests.length > 0 ? guestStyles[safeGuestIndex] : undefined;
  const hasSelectedOverride = Boolean(selectedOverride);
  /** Style that actually renders the selected guest (custom copy or shared). */
  const selectedStyle = selectedOverride ?? style;
  /** Style shown in the styling controls for the active editing scope. */
  const activeStyle = activeScope === "guest" ? selectedStyle : style;
  const canResetActiveStyle = activeScope === "all" || hasSelectedOverride;

  const renderKey = React.useMemo(
    () =>
      JSON.stringify({
        t: template?.id ?? null,
        g: guests,
        s: style,
        o: guestStyles,
      }),
    [template?.id, guests, style, guestStyles],
  );

  const galleryKey = React.useMemo(
    () =>
      [
        template?.id ?? "none",
        rawSheet?.fileName ?? "none",
        rawSheet?.fileSize ?? 0,
        rawSheet?.originalRowCount ?? 0,
        columnIndex ?? -1,
        hasHeader ? "h" : "n",
      ].join("|"),
    [
      template?.id,
      rawSheet?.fileName,
      rawSheet?.fileSize,
      rawSheet?.originalRowCount,
      columnIndex,
      hasHeader,
    ],
  );

  const isPackaging = zipState.status === "packaging";
  const isLocked = isGenerating || isPackaging;
  const canGenerate =
    Boolean(template) &&
    guests.length > 0 &&
    formats.length > 0 &&
    !templateLoading &&
    !dataLoading &&
    !isGenerating;

  /* --------------------------- URL lifecycle -------------------------- */
  React.useEffect(() => {
    const url = template?.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [template?.url]);

  /* ------------------------- Result invalidation ---------------------- */
  /**
   * Called from every handler that can change what an exported file looks like.
   * Event-driven on purpose: no effect churn, and no stale downloads can survive
   * a template, guest list, styling, or per-guest style change.
   */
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

  /** Custom styles are tied to the current guest rows, so clear them on data changes. */
  const clearGuestEdits = React.useCallback(() => {
    setGuestStyles(EMPTY_GUEST_STYLES);
    setEditScopeState("all");
  }, []);

  /* ----------------------------- Template ----------------------------- */
  const loadTemplate = React.useCallback(
    async (file: File) => {
      const requestId = templateRequestRef.current + 1;
      templateRequestRef.current = requestId;
      setTemplateError(null);
      setTemplateLoading(true);

      try {
        const asset = await loadTemplateFile(file);
        if (templateRequestRef.current !== requestId) {
          URL.revokeObjectURL(asset.url);
          return;
        }
        invalidateResults();
        clearGuestEdits();
        setTemplate(asset);
      } catch (error) {
        if (templateRequestRef.current === requestId) {
          setTemplateError(errorMessage(error, "We couldn't open that image."));
        }
      } finally {
        if (templateRequestRef.current === requestId) {
          setTemplateLoading(false);
        }
      }
    },
    [invalidateResults, clearGuestEdits],
  );

  const removeTemplate = React.useCallback(() => {
    templateRequestRef.current += 1;
    invalidateResults();
    clearGuestEdits();
    setTemplateLoading(false);
    setTemplateError(null);
    setTemplate(null);
  }, [invalidateResults, clearGuestEdits]);

  /* ---------------------------- Guest list ---------------------------- */
  const loadSpreadsheet = React.useCallback(
    async (file: File) => {
      const requestId = dataRequestRef.current + 1;
      dataRequestRef.current = requestId;
      setDataError(null);
      setDataLoading(true);
      setPendingFileName(file.name);

      try {
        const raw = await parseSpreadsheetFile(file);
        if (dataRequestRef.current !== requestId) return;

        const nextDerived = deriveSheet(raw, true);
        const detected = detectNameColumn(nextDerived);

        invalidateResults();
        clearGuestEdits();
        setRawSheet(raw);
        setHasHeaderState(true);
        setColumnIndex(detected);
        setSelectedGuestIndex(0);
      } catch (error) {
        if (dataRequestRef.current === requestId) {
          setDataError(errorMessage(error, "We couldn't read that spreadsheet."));
        }
      } finally {
        if (dataRequestRef.current === requestId) {
          setDataLoading(false);
          setPendingFileName(null);
        }
      }
    },
    [invalidateResults, clearGuestEdits],
  );

  const removeSpreadsheet = React.useCallback(() => {
    dataRequestRef.current += 1;
    invalidateResults();
    clearGuestEdits();
    setRawSheet(null);
    setHasHeaderState(true);
    setColumnIndex(null);
    setDataLoading(false);
    setPendingFileName(null);
    setDataError(null);
    setSelectedGuestIndex(0);
  }, [invalidateResults, clearGuestEdits]);

  const setHasHeader = React.useCallback(
    (value: boolean) => {
      invalidateResults();
      clearGuestEdits();
      if (rawSheet) {
        const nextDerived = deriveSheet(rawSheet, value);
        const nextIndex =
          columnIndex != null && nextDerived.columns[columnIndex]
            ? columnIndex
            : detectNameColumn(nextDerived);
        setColumnIndex(nextIndex);
      }
      setHasHeaderState(value);
      setSelectedGuestIndex(0);
    },
    [invalidateResults, clearGuestEdits, rawSheet, columnIndex],
  );

  const selectColumn = React.useCallback(
    (index: number) => {
      invalidateResults();
      clearGuestEdits();
      setColumnIndex(index);
      setSelectedGuestIndex(0);
    },
    [invalidateResults, clearGuestEdits],
  );

  /* --------------------------- Text styling --------------------------- */
  const writeSelectedGuestStyle = React.useCallback(
    (updater: (current: InvitationTextStyle) => InvitationTextStyle) => {
      setGuestStyles((previous) => {
        const current = previous[safeGuestIndex] ?? style;
        return { ...previous, [safeGuestIndex]: updater(current) };
      });
    },
    [safeGuestIndex, style],
  );

  /**
   * Style-control edits follow the active scope: shared style for "all", or the
   * selected guest's own copy when "This guest only" is active.
   */
  const updateStyle = React.useCallback(
    (patch: Partial<InvitationTextStyle>) => {
      invalidateResults();
      if (activeScope === "guest") {
        writeSelectedGuestStyle((current) => ({ ...current, ...patch }));
      } else {
        setStyle((current) => ({ ...current, ...patch }));
      }
    },
    [activeScope, invalidateResults, writeSelectedGuestStyle],
  );

  const updateShadow = React.useCallback(
    (patch: Partial<InvitationShadow>) => {
      invalidateResults();
      if (activeScope === "guest") {
        writeSelectedGuestStyle((current) => ({
          ...current,
          shadow: { ...current.shadow, ...patch },
        }));
      } else {
        setStyle((current) => ({
          ...current,
          shadow: { ...current.shadow, ...patch },
        }));
      }
    },
    [activeScope, invalidateResults, writeSelectedGuestStyle],
  );

  /**
   * Direct edits on the artwork (dragging, arrow keys) always change the image
   * being looked at: a custom-styled guest gets an override, otherwise the
   * active scope decides.
   */
  const updatePreviewStyle = React.useCallback(
    (patch: Partial<InvitationTextStyle>) => {
      if (guests.length === 0) return;
      invalidateResults();
      if (hasSelectedOverride || activeScope === "guest") {
        writeSelectedGuestStyle((current) => ({ ...current, ...patch }));
      } else {
        setStyle((current) => ({ ...current, ...patch }));
      }
    },
    [guests.length, hasSelectedOverride, activeScope, invalidateResults, writeSelectedGuestStyle],
  );

  const recenterText = React.useCallback(() => {
    if (guests.length === 0) return;
    invalidateResults();
    if (hasSelectedOverride || activeScope === "guest") {
      writeSelectedGuestStyle((current) => ({ ...current, ...DEFAULT_POSITION }));
    } else {
      setStyle((current) => ({ ...current, ...DEFAULT_POSITION }));
    }
  }, [guests.length, hasSelectedOverride, activeScope, invalidateResults, writeSelectedGuestStyle]);

  /** In "all" scope reset restores the shared defaults; in guest scope it removes the override. */
  const resetActiveStyle = React.useCallback(() => {
    if (activeScope === "guest") {
      if (!hasSelectedOverride) return;
      invalidateResults();
      setGuestStyles((previous) => {
        if (!(safeGuestIndex in previous)) return previous;
        const next = { ...previous };
        delete next[safeGuestIndex];
        return next;
      });
    } else {
      invalidateResults();
      setStyle(createDefaultInvitationStyle());
    }
  }, [activeScope, hasSelectedOverride, safeGuestIndex, invalidateResults]);

  const selectEditScope = React.useCallback(
    (scope: EditScope) => {
      if (scope === "guest" && guests.length === 0) return;
      setEditScopeState(scope);
    },
    [guests.length],
  );

  /* ---------------------------- Custom fonts -------------------------- */
  const addCustomFont = React.useCallback(
    async (file: File) => {
      const requestId = fontRequestRef.current + 1;
      fontRequestRef.current = requestId;
      setCustomFontError(null);
      setCustomFontLoading(true);

      try {
        const font = await registerCustomFontFile(file);
        if (fontRequestRef.current !== requestId) {
          unregisterCustomFont(font.id);
          return;
        }

        setCustomFonts((previous) => {
          const usedLabels = new Set(previous.map((item) => item.label.toLowerCase()));
          let label = font.label;
          let suffix = 2;
          while (usedLabels.has(label.toLowerCase())) {
            label = `${font.label} ${suffix}`;
            suffix += 1;
          }
          return [...previous, { ...font, label }];
        });

        // Apply the new font to whichever scope is currently being edited.
        updateStyle({ fontId: font.id });
      } catch (error) {
        if (fontRequestRef.current === requestId) {
          setCustomFontError(errorMessage(error, "We couldn't load that font."));
        }
      } finally {
        if (fontRequestRef.current === requestId) {
          setCustomFontLoading(false);
        }
      }
    },
    [updateStyle],
  );

  const removeCustomFont = React.useCallback(
    (id: string) => {
      const fallbackFontId = DEFAULT_INVITATION_STYLE.fontId;
      const usedByBase = style.fontId === id;
      const usedByGuests = Object.values(guestStyles).some(
        (guestStyle) => guestStyle.fontId === id,
      );

      if (usedByBase || usedByGuests) invalidateResults();

      if (usedByBase) {
        setStyle((current) =>
          current.fontId === id ? { ...current, fontId: fallbackFontId } : current,
        );
      }

      if (usedByGuests) {
        setGuestStyles((previous) => {
          let changed = false;
          const next: GuestStyleMap = {};
          for (const [key, guestStyle] of Object.entries(previous)) {
            if (guestStyle.fontId === id) {
              next[Number(key)] = { ...guestStyle, fontId: fallbackFontId };
              changed = true;
            } else {
              next[Number(key)] = guestStyle;
            }
          }
          return changed ? next : previous;
        });
      }

      unregisterCustomFont(id);
      setCustomFonts((previous) => previous.filter((font) => font.id !== id));
    },
    [style.fontId, guestStyles, invalidateResults],
  );

  /* ------------------------------ Guests ------------------------------ */
  const selectGuest = React.useCallback(
    (index: number) => {
      if (guests.length === 0) return;
      const clamped = Math.min(Math.max(index, 0), guests.length - 1);
      setSelectedGuestIndex(clamped);
    },
    [guests.length],
  );

  const showPreviousGuest = React.useCallback(() => {
    if (guests.length === 0) return;
    setSelectedGuestIndex((current) => {
      const safe = Math.min(current, guests.length - 1);
      return (safe - 1 + guests.length) % guests.length;
    });
  }, [guests.length]);

  const showNextGuest = React.useCallback(() => {
    if (guests.length === 0) return;
    setSelectedGuestIndex((current) => {
      const safe = Math.min(current, guests.length - 1);
      return (safe + 1) % guests.length;
    });
  }, [guests.length]);

  /* ------------------------------ Formats ----------------------------- */
  const toggleFormat = React.useCallback((format: ExportFormat) => {
    setFormats((current) => {
      if (current.includes(format)) {
        if (current.length === 1) return current;
        return FORMAT_ORDER.filter((item) => item !== format && current.includes(item));
      }
      return FORMAT_ORDER.filter((item) => item === format || current.includes(item));
    });
  }, []);

  /* ----------------------------- Generate ----------------------------- */
  const generate = React.useCallback(async () => {
    if (!template || guests.length === 0 || formats.length === 0 || isGenerating) {
      return;
    }

    const requestId = generationIdRef.current + 1;
    generationIdRef.current = requestId;

    const controller = new AbortController();
    abortRef.current = controller;

    const snapshot = {
      template,
      style: cloneStyle(style),
      guestStyles: { ...guestStyles },
      guests: [...guests],
      formats: [...formats],
      key: renderKey,
    };
    const total = snapshot.guests.length;

    setIsGenerating(true);
    setIsCancelling(false);
    setProgress({ done: 0, total, currentName: snapshot.guests[0] ?? "" });
    setResults([]);
    generatedKeyRef.current = null;
    setGeneratedKey(null);
    setStaleNotice(false);
    setRunMessage(null);
    setHasDownloaded(false);
    setZipState({ status: "idle", percent: 0 });

    try {
      const outcome = await generateInvitationBatch({
        template: snapshot.template,
        style: snapshot.style,
        guestStyles: snapshot.guestStyles,
        guests: snapshot.guests,
        formats: snapshot.formats,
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
        // A run cancelled before the first guest produced nothing to invalidate later.
        setResults([]);
        generatedKeyRef.current = null;
        setGeneratedKey(null);
      }

      if (outcome.cancelled) {
        setRunMessage(
          outcome.results.length > 0
            ? `Stopped after ${outcome.results.length} of ${total} guests. The files finished so far are ready below.`
            : "Generation stopped before any invitations were finished.",
        );
      } else {
        const failed = outcome.results.filter((result) => result.error).length;
        if (failed > 0) {
          setRunMessage(
            `${failed} of ${total} invitation${total === 1 ? "" : "s"} couldn't be rendered. The rest are ready below.`,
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
          "We couldn't generate the invitations. Close some tabs or try a smaller batch.",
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
  }, [template, guests, formats, style, guestStyles, renderKey, isGenerating]);

  const cancelGeneration = React.useCallback(() => {
    if (!abortRef.current) return;
    setIsCancelling(true);
    abortRef.current.abort();
  }, []);

  /* ----------------------------- Downloads ---------------------------- */
  const downloadSingle = React.useCallback((_result: GeneratedInvitation, file: GeneratedFile) => {
    downloadBlob(file.blob, file.fileName);
    setHasDownloaded(true);
  }, []);

  const downloadZip = React.useCallback(async () => {
    if (results.length === 0 || zipState.status === "packaging") return;

    const snapshot = results;
    setZipState({ status: "packaging", percent: 0 });
    setRunMessage(null);

    try {
      const blob = await buildInvitationsZip(snapshot, ({ percent }) => {
        setZipState({ status: "packaging", percent });
      });
      const guestCount = snapshot.filter((result) => result.files.length > 0).length;
      downloadBlob(blob, `capyflow-invitations-${guestCount}-guests.zip`);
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
    templateRequestRef.current += 1;
    dataRequestRef.current += 1;
    generationIdRef.current += 1;
    fontRequestRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;

    setTemplate(null);
    setTemplateLoading(false);
    setTemplateError(null);

    setRawSheet(null);
    setHasHeaderState(true);
    setColumnIndex(null);
    setDataLoading(false);
    setPendingFileName(null);
    setDataError(null);

    setStyle(createDefaultInvitationStyle());
    setGuestStyles(EMPTY_GUEST_STYLES);
    setEditScopeState("all");
    setSelectedGuestIndex(0);
    setFormats(DEFAULT_FORMATS);
    clearCustomFontRegistry();
    setCustomFonts([]);
    setCustomFontLoading(false);
    setCustomFontError(null);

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
  }, []);

  const hasWorkspaceContent = Boolean(
    template || rawSheet || results.length > 0 || templateError || dataError,
  );

  return {
    // template
    template,
    templateLoading,
    templateError,
    loadTemplate,
    removeTemplate,
    // guest list
    rawSheet,
    derived,
    activeColumn,
    columnIndex,
    hasHeader,
    guests,
    dataLoading,
    pendingFileName,
    dataError,
    loadSpreadsheet,
    removeSpreadsheet,
    setHasHeader,
    selectColumn,
    // guests navigation
    selectedGuestIndex: safeGuestIndex,
    selectedGuest,
    selectGuest,
    showPreviousGuest,
    showNextGuest,
    galleryKey,
    // style
    style,
    guestStyles,
    editScope: activeScope,
    selectedStyle,
    activeStyle,
    hasSelectedOverride,
    canResetActiveStyle,
    updateStyle,
    updateShadow,
    updatePreviewStyle,
    recenterText,
    resetActiveStyle,
    selectEditScope,
    // custom fonts
    customFonts,
    customFontLoading,
    customFontError,
    addCustomFont,
    removeCustomFont,
    // formats
    formats,
    toggleFormat,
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

export type InvitationWorkspace = ReturnType<typeof useInvitationWorkspace>;
