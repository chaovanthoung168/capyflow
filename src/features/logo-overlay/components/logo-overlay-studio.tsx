"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { WorkflowRail } from "@/features/invitations/components/workflow-rail";
import { LogoPreviewPanel } from "@/features/logo-overlay/components/logo-preview-panel";
import { LogoUploadSection } from "@/features/logo-overlay/components/logo-upload-section";
import { OverlayGeneratePanel } from "@/features/logo-overlay/components/overlay-generate-panel";
import { OverlayResultsPanel } from "@/features/logo-overlay/components/overlay-results-panel";
import { PhotoUploadSection } from "@/features/logo-overlay/components/photo-upload-section";
import { PlacementControls } from "@/features/logo-overlay/components/placement-controls";
import { useLogoOverlayWorkspace } from "@/features/logo-overlay/hooks/use-logo-overlay-workspace";

export function LogoOverlayStudio() {
  const ws = useLogoOverlayWorkspace();
  const [confirmClearOpen, setConfirmClearOpen] = React.useState(false);
  const wasGeneratingRef = React.useRef(false);

  const uploadComplete = ws.photos.length > 0 && Boolean(ws.logo);
  const resultsReady = ws.results.length > 0;

  // Placement and preview share the screen, so both stay active together.
  const activeSteps = !uploadComplete
    ? [1]
    : ws.isGenerating
      ? [4]
      : resultsReady
        ? [5]
        : [2, 3];

  /* Bring the downloads into view when a batch finishes with files to show. */
  React.useEffect(() => {
    const wasGenerating = wasGeneratingRef.current;
    wasGeneratingRef.current = ws.isGenerating;

    if (wasGenerating && !ws.isGenerating && ws.results.length > 0) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.requestAnimationFrame(() => {
        document.getElementById("overlay-downloads")?.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        });
      });
    }
  }, [ws.isGenerating, ws.results.length]);

  return (
    <div className="mx-auto w-full max-w-[1180px] px-4 pt-8 pb-16 sm:px-6 sm:pt-10 lg:px-8">
      {/* Page heading */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Link
            href="/#tools"
            className="inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            All tools
          </Link>
          <h1 className="font-display mt-4 text-[clamp(2.5rem,5vw,3.9rem)] leading-[0.95] font-bold tracking-[-0.05em]">
            Bulk logo studio
          </h1>
          <p className="mt-3 max-w-[40rem] text-[0.975rem] leading-relaxed text-muted-foreground sm:text-base">
            Add your logo once, then stamp it onto every photo with the same size,
            position, opacity, and rotation. Everything happens right in this tab.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-muted-foreground">
            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
            Local-only processing
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9"
            onClick={() => setConfirmClearOpen(true)}
            disabled={!ws.hasWorkspaceContent || ws.isLocked}
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Clear workspace
          </Button>
        </div>
      </div>

      <div className="mt-8">
        <WorkflowRail
          ariaLabel="Bulk logo studio workflow"
          activeSteps={activeSteps}
          steps={[
            {
              number: 1,
              label: "Upload",
              href: "#overlay-setup",
              complete: uploadComplete,
            },
            {
              number: 2,
              label: "Position",
              href: "#overlay-position",
              complete: uploadComplete,
            },
            {
              number: 3,
              label: "Preview",
              href: "#overlay-preview",
              complete: uploadComplete,
            },
            {
              number: 4,
              label: "Process",
              href: "#overlay-generate",
              complete: resultsReady,
            },
            {
              number: 5,
              label: "Download",
              href: resultsReady ? "#overlay-downloads" : "#overlay-generate",
              complete: ws.hasDownloaded,
            },
          ]}
        />
      </div>

      {/* Workbench: uploads and placement on the left, sticky live preview on the right */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] xl:gap-6">
        <div
          id="overlay-setup"
          className="scroll-mt-24 overflow-hidden rounded-[28px] border border-border bg-card lg:col-start-1 lg:row-start-1"
        >
          <PhotoUploadSection
            photos={ws.photos}
            error={ws.photoError}
            disabled={ws.isLocked}
            onAddPhotos={ws.addPhotos}
            onRemovePhoto={ws.removePhoto}
            onClearPhotos={ws.clearPhotos}
          />

          <div className="mx-5 border-t border-border sm:mx-6 lg:mx-7" />

          <LogoUploadSection
            logo={ws.logo}
            loading={ws.logoLoading}
            error={ws.logoError}
            disabled={ws.isLocked}
            onFile={(file) => {
              void ws.loadLogo(file);
            }}
            onRemove={ws.removeLogo}
          />

          <div className="border-t border-border">
            <PlacementControls
              settings={ws.settings}
              disabled={ws.isLocked}
              onSettingsChange={ws.updateSettings}
              onReset={ws.resetSettings}
            />
          </div>
        </div>

        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-stretch">
          <div className="min-w-0 lg:sticky lg:top-24">
            <LogoPreviewPanel
              photos={ws.photos}
              photoKey={ws.photoKey}
              logo={ws.logo}
              settings={ws.settings}
              selectedIndex={ws.selectedPhotoIndex}
              locked={ws.isLocked}
              onSelectPhoto={ws.selectPhoto}
              onPreviousPhoto={ws.showPreviousPhoto}
              onNextPhoto={ws.showNextPhoto}
              onRemovePhoto={(photo) => ws.removePhoto(photo.id)}
              onSettingsChange={ws.updateSettings}
            />
          </div>
        </div>

        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <OverlayGeneratePanel
            format={ws.format}
            onFormatChange={ws.setFormat}
            photoCount={ws.photos.length}
            hasLogo={Boolean(ws.logo)}
            hasResults={resultsReady}
            canGenerate={ws.canGenerate}
            isGenerating={ws.isGenerating}
            isCancelling={ws.isCancelling}
            isPackaging={ws.isPackaging}
            progress={ws.progress}
            staleNotice={ws.staleNotice}
            runMessage={ws.runMessage}
            onGenerate={() => {
              void ws.generate();
            }}
            onCancel={ws.cancelGeneration}
          />
        </div>
      </div>

      {resultsReady ? (
        <div className="mt-6">
          <OverlayResultsPanel
            key={ws.generatedKey ?? "overlay-results"}
            results={ws.results}
            format={ws.format}
            zipState={ws.zipState}
            onDownloadSingle={ws.downloadSingle}
            onDownloadZip={() => {
              void ws.downloadZip();
            }}
            onClearResults={ws.clearResults}
          />
        </div>
      ) : null}

      {/* Clear workspace confirmation */}
      <Dialog open={confirmClearOpen} onOpenChange={setConfirmClearOpen}>
        <DialogContent showCloseButton={false} className="max-w-md">
          <DialogHeader>
            <DialogTitle>Clear this workspace?</DialogTitle>
            <DialogDescription>
              Your photos, logo, placement settings, and any generated files will be
              removed from this tab. Nothing is saved anywhere else.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmClearOpen(false)}
            >
              Keep working
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                ws.clearWorkspace();
                setConfirmClearOpen(false);
              }}
            >
              Clear workspace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
