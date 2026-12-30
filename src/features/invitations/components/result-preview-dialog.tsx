"use client";

import * as React from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { drawInvitation } from "@/lib/canvas/draw-invitation";
import { loadInvitationFont } from "@/lib/invitation/fonts";
import { getExportFormat } from "@/lib/invitation/config";
import { formatBytes, formatCount } from "@/lib/utils";
import type {
  GeneratedFile,
  GeneratedInvitation,
  GuestStyleMap,
  InvitationTextStyle,
  TemplateAsset,
} from "@/types/invitation";

interface ResultPreviewDialogProps {
  result: GeneratedInvitation | null;
  template: TemplateAsset | null;
  /** Shared style, used when the guest has no individual override. */
  style: InvitationTextStyle;
  guestStyles: GuestStyleMap;
  onOpenChange: (open: boolean) => void;
  onDownloadFile: (result: GeneratedInvitation, file: GeneratedFile) => void;
}

export function ResultPreviewDialog({
  result,
  template,
  style,
  guestStyles,
  onOpenChange,
  onDownloadFile,
}: ResultPreviewDialogProps) {
  // Generated results keep their 1-based row index, so map back to the guest slot.
  const resultStyle = result ? (guestStyles[result.index - 1] ?? style) : style;

  return (
    <Dialog open={Boolean(result)} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        {result ? (
          <>
            <DialogHeader>
              <DialogTitle className="truncate pr-2">{result.guestName}</DialogTitle>
              <DialogDescription>
                Guest {formatCount(result.index)}. This preview matches the generated
                files.
              </DialogDescription>
            </DialogHeader>

            {template ? (
              <StaticInvitationCanvas
                template={template}
                style={resultStyle}
                guestName={result.guestName}
              />
            ) : (
              <p className="rounded-2xl bg-secondary/60 px-4 py-6 text-center text-sm text-muted-foreground">
                The template is no longer available, so this preview can&rsquo;t be drawn.
              </p>
            )}

            {result.files.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                {result.files.map((file) => (
                  <Button
                    key={file.format}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onDownloadFile(result, file)}
                    title={file.fileName}
                  >
                    <Download className="size-3.5" aria-hidden="true" />
                    {getExportFormat(file.format).label}
                    <span className="font-normal text-muted-foreground">
                      {formatBytes(file.size)}
                    </span>
                  </Button>
                ))}
              </div>
            ) : result.error ? (
              <p className="text-sm text-destructive">{result.error}</p>
            ) : null}
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function StaticInvitationCanvas({
  template,
  style,
  guestName,
}: {
  template: TemplateAsset;
  style: InvitationTextStyle;
  guestName: string;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const targetWidth = Math.min(template.width, 1080);
  const targetHeight = Math.max(1, Math.round(targetWidth * (template.height / template.width)));

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = targetWidth;
    canvas.height = targetHeight;

    let active = true;
    const draw = () => {
      drawInvitation(ctx, template.image, targetWidth, targetHeight, {
        guestName,
        style,
      });
    };

    draw();
    loadInvitationFont(style.fontId, style.bold, style.italic)
      .then(() => {
        if (active) draw();
      })
      .catch(() => {
        // Fallback face is already drawn.
      });

    return () => {
      active = false;
    };
  }, [template, style, guestName, targetWidth, targetHeight]);

  return (
    <div className="bg-dot-grid flex items-center justify-center rounded-2xl border border-border bg-secondary/40 p-4 sm:p-6">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Invitation for ${guestName}`}
        className="block h-auto max-h-[58dvh] w-auto max-w-full rounded-[3px] bg-white shadow-[0_22px_45px_-22px_rgba(68,41,28,0.45)] ring-1 ring-black/10"
      />
    </div>
  );
}
