"use client";

import * as React from "react";
import { ImagePlus, Loader2 } from "lucide-react";

import { FileDropzone } from "@/components/uploader/file-dropzone";
import { UploadedFileCard } from "@/components/uploader/uploaded-file-card";
import { FieldError, SetupSection } from "@/features/invitations/components/setup-section";
import { TEMPLATE_ACCEPT, MAX_TEMPLATE_BYTES } from "@/lib/image/template";
import { formatBytes } from "@/lib/utils";
import type { TemplateAsset } from "@/types/invitation";

interface TemplateSectionProps {
  template: TemplateAsset | null;
  loading: boolean;
  error: string | null;
  disabled: boolean;
  onFile: (file: File) => void;
  onRemove: () => void;
}

export function TemplateSection({
  template,
  loading,
  error,
  disabled,
  onFile,
  onRemove,
}: TemplateSectionProps) {
  const replaceInputRef = React.useRef<HTMLInputElement>(null);
  const maxMb = Math.round(MAX_TEMPLATE_BYTES / (1024 * 1024));

  const handleReplaceChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onFile(file);
  };

  return (
    <SetupSection
      step={1}
      title="Upload your template"
      description="A flat JPG or PNG with clear space for the guest's name."
    >
      {template ? (
        <>
          <UploadedFileCard
            title={template.fileName}
            meta={`${template.width.toLocaleString("en-US")} × ${template.height.toLocaleString("en-US")} px · ${formatBytes(template.fileSize)}`}
            leading={
              // eslint-disable-next-line @next/next/no-img-element -- local object URL thumbnail
              <img
                src={template.url}
                alt=""
                className="size-full object-cover"
                draggable={false}
              />
            }
            onReplace={() => replaceInputRef.current?.click()}
            onRemove={onRemove}
            disabled={disabled || loading}
          />
          <input
            ref={replaceInputRef}
            type="file"
            accept={TEMPLATE_ACCEPT}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleReplaceChange}
          />
          {loading ? (
            <p className="mt-2.5 flex items-center gap-2 text-xs text-muted-foreground" role="status">
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              Opening the new template…
            </p>
          ) : null}
        </>
      ) : (
        <FileDropzone
          id="template-upload"
          accept={TEMPLATE_ACCEPT}
          title={loading ? "Opening your template…" : "Drop your invitation template"}
          description={`JPG or PNG, up to ${maxMb} MB.`}
          icon={<ImagePlus className="size-5" />}
          onFile={onFile}
          disabled={disabled}
          busy={loading}
        />
      )}

      {error ? <FieldError>{error}</FieldError> : null}
    </SetupSection>
  );
}
