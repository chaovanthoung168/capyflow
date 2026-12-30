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
import { DataSection } from "@/features/invitations/components/data-section";
import { GeneratePanel } from "@/features/invitations/components/generate-panel";
import { PreviewPanel } from "@/features/invitations/components/preview-panel";
import { ResultsPanel } from "@/features/invitations/components/results-panel";
import { StyleControls } from "@/features/invitations/components/style-controls";
import { TemplateSection } from "@/features/invitations/components/template-section";
import { WorkflowRail } from "@/features/invitations/components/workflow-rail";
import { useInvitationWorkspace } from "@/features/invitations/hooks/use-invitation-workspace";

export function InvitationStudio() {
  const ws = useInvitationWorkspace();
  const [confirmClearOpen, setConfirmClearOpen] = React.useState(false);
  const wasGeneratingRef = React.useRef(false);

  const uploadComplete = Boolean(ws.template && ws.guests.length > 0);
  const resultsReady = ws.results.length > 0;

  // Personalize and Preview happen side by side, so both stay active together.
  const activeSteps = !uploadComplete
    ? [1]
    : ws.isGenerating
      ? [4]
      : resultsReady
        ? [5]
        : [2, 3];

  /* Bring the downloads into view when a run finishes with files to show. */
  React.useEffect(() => {
    const wasGenerating = wasGeneratingRef.current;
    wasGeneratingRef.current = ws.isGenerating;

    if (wasGenerating && !ws.isGenerating && ws.results.length > 0) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.requestAnimationFrame(() => {
        document.getElementById("downloads")?.scrollIntoView({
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
            Invitation studio
          </h1>
          <p className="mt-3 max-w-[38rem] text-[0.975rem] leading-relaxed text-muted-foreground sm:text-base">
            One template, one guest list, and a full batch of names set exactly where
            you want them. Everything happens right in this tab.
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
          ariaLabel="Invitation studio workflow"
          activeSteps={activeSteps}
          steps={[
            { number: 1, label: "Upload", href: "#setup", complete: uploadComplete },
            { number: 2, label: "Personalize", href: "#style", complete: uploadComplete },
            { number: 3, label: "Preview", href: "#preview", complete: uploadComplete },
            { number: 4, label: "Generate", href: "#generate", complete: resultsReady },
            {
              number: 5,
              label: "Download",
              href: resultsReady ? "#downloads" : "#generate",
              complete: ws.hasDownloaded,
            },
          ]}
        />
      </div>

      {/* Workbench: setup and generate on the left, live preview sticky on the right */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] xl:gap-6">
        <div
          id="setup"
          className="scroll-mt-24 overflow-hidden rounded-[28px] border border-border bg-card lg:col-start-1 lg:row-start-1"
        >
          <TemplateSection
            template={ws.template}
            loading={ws.templateLoading}
            error={ws.templateError}
            disabled={ws.isLocked}
            onFile={(file) => {
              void ws.loadTemplate(file);
            }}
            onRemove={ws.removeTemplate}
          />

          <div className="mx-5 border-t border-border sm:mx-6 lg:mx-7" />

          <DataSection
            rawSheet={ws.rawSheet}
            derived={ws.derived}
            columnIndex={ws.columnIndex}
            hasHeader={ws.hasHeader}
            guests={ws.guests}
            loading={ws.dataLoading}
            pendingFileName={ws.pendingFileName}
            error={ws.dataError}
            disabled={ws.isLocked}
            onFile={(file) => {
              void ws.loadSpreadsheet(file);
            }}
            onRemove={ws.removeSpreadsheet}
            onHasHeaderChange={ws.setHasHeader}
            onColumnChange={ws.selectColumn}
          />

          <div id="style" className="scroll-mt-24 border-t border-border">
            <StyleControls
              style={ws.activeStyle}
              template={ws.template}
              disabled={ws.isLocked}
              scope={ws.editScope}
              guestName={ws.selectedGuest}
              hasOverride={ws.hasSelectedOverride}
              customFonts={ws.customFonts}
              fontLoading={ws.customFontLoading}
              fontError={ws.customFontError}
              onAddFont={(file) => {
                void ws.addCustomFont(file);
              }}
              onRemoveFont={ws.removeCustomFont}
              onScopeChange={ws.selectEditScope}
              onStyleChange={ws.updateStyle}
              onShadowChange={ws.updateShadow}
              onReset={ws.resetActiveStyle}
            />
          </div>
        </div>

        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-stretch">
          <div className="min-w-0 lg:sticky lg:top-24">
            <PreviewPanel
              template={ws.template}
              style={ws.style}
              guestStyles={ws.guestStyles}
              scope={ws.editScope}
              guestName={ws.selectedGuest}
              guestIndex={ws.selectedGuestIndex}
              totalGuests={ws.guests.length}
              guests={ws.guests}
              galleryKey={ws.galleryKey}
              locked={ws.isLocked}
              onSelectGuest={ws.selectGuest}
              onPreviousGuest={ws.showPreviousGuest}
              onNextGuest={ws.showNextGuest}
              onPreviewStyleChange={ws.updatePreviewStyle}
              onRecenter={ws.recenterText}
            />
          </div>
        </div>

        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <GeneratePanel
            formats={ws.formats}
            onToggleFormat={ws.toggleFormat}
            guestCount={ws.guests.length}
            hasTemplate={Boolean(ws.template)}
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
          <ResultsPanel
            key={ws.generatedKey ?? "invitation-results"}
            results={ws.results}
            totalGuests={ws.guests.length}
            template={ws.template}
            style={ws.style}
            guestStyles={ws.guestStyles}
            zipState={ws.zipState}
            disabled={ws.isGenerating}
            onDownloadFile={ws.downloadSingle}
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
              Your template, guest list, styling, and any generated files will be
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
