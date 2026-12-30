"use client";

import * as React from "react";
import { ImagePlus, Loader2 } from "lucide-react";

import { FileDropzone } from "@/components/uploader/file-dropzone";
import { UploadedFileCard } from "@/components/uploader/uploaded-file-card";
import {
  FieldError,
  SetupSection,
} from "@/features/invitations/components/setup-section";
import {
  LOGO_ACCEPT,
  MAX_LOGO_BYTES,
} from "@/lib/image/photo";
import { formatBytes } from "@/lib/utils";
import type { LogoAsset } from "@/types/logo-overlay";

interface LogoUploadSectionProps {
  logo: LogoAsset | null;
  loading: boolean;
  error: string | null;
  disabled: boolean;
  onFile: (file: File) => void;
  onRemove: () => void;
}

export function LogoUploadSection({
  logo,
  loading,
  error,
  disabled,
  onFile,
  onRemove,
}: LogoUploadSectionProps) {
  const replaceInputRef = React.useRef<HTMLInputElement>(null);
  const maxMb = Math.round(MAX_LOGO_BYTES / (1024 * 1024));

  const handleReplaceChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onFile(file);
  };

  return (
    <SetupSection
      id="overlay-logo"
      step={2}
      title="Add your logo"
      description="A PNG with a transparent background blends best. It will be stamped onto every photo."
    >
      {logo ? (
        <>
          <UploadedFileCard
            title={logo.fileName}
            meta={`${logo.width.toLocaleString("en-US")} × ${logo.height.toLocaleString("en-US")} px · ${formatBytes(logo.fileSize)}`}
            leading={
              // eslint-disable-next-line @next/next/no-img-element -- local object URL thumbnail
              <img
                src={logo.url}
                alt=""
                className="size-full object-contain p-1.5"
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
            accept={LOGO_ACCEPT}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleReplaceChange}
          />
          {loading ? (
            <p
              className="mt-2.5 flex items-center gap-2 text-xs text-muted-foreground"
              role="status"
            >
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              Opening the new logo…
            </p>
          ) : null}
        </>
      ) : (
        <FileDropzone
          id="overlay-logo-upload"
          accept={LOGO_ACCEPT}
          title={loading ? "Opening your logo…" : "Drop your logo image"}
          description={`PNG recommended, JPG works too. Up to ${maxMb} MB.`}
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
