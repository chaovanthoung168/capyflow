"use client";

import * as React from "react";
import { Images, X } from "lucide-react";

import { FileDropzone } from "@/components/uploader/file-dropzone";
import { Button } from "@/components/ui/button";
import {
  FieldError,
  SetupSection,
} from "@/features/invitations/components/setup-section";
import {
  MAX_PHOTOS,
  MAX_PHOTO_BYTES,
  PHOTO_ACCEPT,
} from "@/lib/image/photo";
import { formatCount } from "@/lib/utils";
import type { PhotoAsset } from "@/types/logo-overlay";

const TRAY_LIMIT = 8;

interface PhotoUploadSectionProps {
  photos: PhotoAsset[];
  error: string | null;
  disabled: boolean;
  onAddPhotos: (files: File[]) => void;
  onRemovePhoto: (id: string) => void;
  onClearPhotos: () => void;
}

export function PhotoUploadSection({
  photos,
  error,
  disabled,
  onAddPhotos,
  onRemovePhoto,
  onClearPhotos,
}: PhotoUploadSectionProps) {
  const maxMb = Math.round(MAX_PHOTO_BYTES / (1024 * 1024));
  const remainingSlots = Math.max(0, MAX_PHOTOS - photos.length);
  const trayPhotos = photos.slice(0, TRAY_LIMIT);

  return (
    <SetupSection
      id="overlay-photos"
      step={1}
      title="Add your photos"
      description="Drop in as many JPG or PNG photos as you need. The same logo settings apply to every one."
    >
      {photos.length > 0 ? (
        <>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[0.8125rem] font-semibold text-foreground">
                {formatCount(photos.length)} {photos.length === 1 ? "photo" : "photos"} ready
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Remove any photo here or from the preview list.
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 shrink-0 px-2.5 text-xs text-muted-foreground hover:text-foreground"
              onClick={onClearPhotos}
              disabled={disabled}
            >
              Remove all
            </Button>
          </div>

          <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
            {trayPhotos.map((photo) => (
              <li key={photo.id} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element -- local object URL thumbnail */}
                <img
                  src={photo.url}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="aspect-square w-full rounded-xl bg-secondary object-cover ring-1 ring-black/10"
                />
                <button
                  type="button"
                  onClick={() => onRemovePhoto(photo.id)}
                  disabled={disabled}
                  aria-label={`Remove ${photo.fileName}`}
                  title="Remove photo"
                  className="absolute -top-1.5 -right-1.5 flex size-6 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition-colors hover:border-primary/40 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>

          {photos.length > TRAY_LIMIT ? (
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              And {formatCount(photos.length - TRAY_LIMIT)} more in the preview list.
            </p>
          ) : null}

          <div className="mt-3.5">
            <FileDropzone
              id="overlay-photo-upload-more"
              accept={PHOTO_ACCEPT}
              multiple
              title="Add more photos"
              description={
                remainingSlots === 0
                  ? `This batch has reached its ${formatCount(MAX_PHOTOS)}-photo limit. Remove a photo to add more.`
                  : `JPG or PNG, up to ${maxMb} MB each. ${formatCount(remainingSlots)} ${remainingSlots === 1 ? "slot" : "slots"} left in this batch.`
              }
              icon={<Images className="size-5" />}
              onFiles={onAddPhotos}
              disabled={disabled || remainingSlots === 0}
              browseLabel="Add"
            />
          </div>
        </>
      ) : (
        <FileDropzone
          id="overlay-photo-upload"
          accept={PHOTO_ACCEPT}
          multiple
          title="Drop your photos here"
          description={`JPG or PNG, up to ${maxMb} MB each. Pick as many as you like, up to ${formatCount(MAX_PHOTOS)}.`}
          icon={<Images className="size-5" />}
          onFiles={onAddPhotos}
          disabled={disabled}
        />
      )}

      {error ? <FieldError>{error}</FieldError> : null}
    </SetupSection>
  );
}
