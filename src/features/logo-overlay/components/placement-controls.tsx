"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { SetupSection } from "@/features/invitations/components/setup-section";
import {
  LOGO_ANCHORS,
  LOGO_SETTINGS_LIMITS,
  getLogoAnchor,
} from "@/lib/logo-overlay/config";
import { cn } from "@/lib/utils";
import type { LogoSettings } from "@/types/logo-overlay";

interface PlacementControlsProps {
  settings: LogoSettings;
  disabled: boolean;
  onSettingsChange: (patch: Partial<LogoSettings>) => void;
  onReset: () => void;
}

function SliderRow({
  label,
  display,
  value,
  min,
  max,
  step,
  disabled,
  onChange,
}: {
  label: string;
  display: string;
  value: number;
  min: number;
  max: number;
  step: number;
  disabled: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[0.8125rem] font-medium text-foreground">{label}</span>
        <span className="text-xs text-muted-foreground tabular-nums">{display}</span>
      </div>
      <Slider
        className="mt-2.5 mb-1.5"
        thumbLabel={label}
        value={[value]}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onValueChange={(next) => {
          const first = next[0];
          if (typeof first === "number") onChange(first);
        }}
      />
    </div>
  );
}

export function PlacementControls({
  settings,
  disabled,
  onSettingsChange,
  onReset,
}: PlacementControlsProps) {
  const activeAnchor = getLogoAnchor(settings.anchor);
  const isFreePosition = settings.freePosition !== null;
  const horizontalMarginDisabled = activeAnchor.column === "center" || isFreePosition;
  const verticalMarginDisabled = activeAnchor.row === "middle" || isFreePosition;
  const limits = LOGO_SETTINGS_LIMITS;

  return (
    <SetupSection
      id="overlay-position"
      step={3}
      title="Place your logo"
      description="Pick a spot, size it, and dial in opacity and rotation. Every photo follows these settings."
      action={
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="-mt-1.5 -mr-2 h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
          onClick={onReset}
          disabled={disabled}
          title="Reset placement to defaults"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset
        </Button>
      }
    >
      <div className="space-y-4">
        {/* Position */}
        <div className="rounded-2xl border border-border bg-background/60 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[0.8125rem] font-semibold text-foreground">Position</p>
            <span className="text-xs text-muted-foreground">
              {isFreePosition ? "Custom position" : activeAnchor.label}
            </span>
          </div>

          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start">
            <div
              role="group"
              aria-label="Logo position"
              className="grid w-fit shrink-0 grid-cols-3 gap-1.5 self-center rounded-2xl border border-border bg-card p-1.5 sm:self-start"
            >
              {LOGO_ANCHORS.map((option) => {
                const selected = !isFreePosition && settings.anchor === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-label={option.label}
                    aria-pressed={selected}
                    title={option.label}
                    disabled={disabled}
                    onClick={() =>
                      onSettingsChange({ anchor: option.id, freePosition: null })
                    }
                    className={cn(
                      "flex size-10 items-center justify-center rounded-lg border transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60",
                      selected
                        ? "border-primary bg-secondary text-foreground shadow-[inset_0_0_0_1px_var(--primary)]"
                        : "border-transparent text-muted-foreground hover:border-border hover:bg-background hover:text-foreground",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="relative block h-[22px] w-[30px] rounded-[4px] border border-border bg-background p-[3px]"
                    >
                      <span
                        className={cn(
                          "flex h-full w-full",
                          option.row === "top"
                            ? "items-start"
                            : option.row === "middle"
                              ? "items-center"
                              : "items-end",
                          option.column === "left"
                            ? "justify-start"
                            : option.column === "center"
                              ? "justify-center"
                              : "justify-end",
                        )}
                      >
                        <span className="block h-[6px] w-[10px] rounded-[2px] bg-current" />
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid min-w-0 flex-1 gap-3.5">
              <SliderRow
                label="Horizontal margin"
                display={
                  isFreePosition
                    ? "Custom"
                    : horizontalMarginDisabled
                      ? "Centered"
                      : `${Math.round(settings.marginX * 100)}%`
                }
                value={settings.marginX}
                min={limits.minMargin}
                max={limits.maxMargin}
                step={limits.marginStep}
                disabled={disabled || horizontalMarginDisabled}
                onChange={(value) => onSettingsChange({ marginX: value })}
              />
              <SliderRow
                label="Vertical margin"
                display={
                  isFreePosition
                    ? "Custom"
                    : verticalMarginDisabled
                      ? "Centered"
                      : `${Math.round(settings.marginY * 100)}%`
                }
                value={settings.marginY}
                min={limits.minMargin}
                max={limits.maxMargin}
                step={limits.marginStep}
                disabled={disabled || verticalMarginDisabled}
                onChange={(value) => onSettingsChange({ marginY: value })}
              />
            </div>
          </div>

          {isFreePosition ? (
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Position is set by dragging on the preview. Pick a preset above to
              snap it back, or{" "}
              <button
                type="button"
                onClick={() => onSettingsChange({ freePosition: null })}
                disabled={disabled}
                className="font-semibold text-primary underline underline-offset-2 hover:text-primary/80 disabled:opacity-60"
              >
                use {activeAnchor.label.toLowerCase()}
              </button>
              .
            </p>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Margins measure from the photo&rsquo;s edges. Center positions stay
              perfectly centered. You can also drag the logo on the preview.
            </p>
          )}
        </div>

        {/* Size */}
        <div className="rounded-2xl border border-border bg-background/60 p-3.5">
          <p className="text-[0.8125rem] font-semibold text-foreground">Size</p>

          <div className="mt-3 space-y-4">
            <SliderRow
              label="Width"
              display={`${Math.round(settings.width * 100)}%`}
              value={settings.width}
              min={limits.minWidth}
              max={limits.maxWidth}
              step={limits.sizeStep}
              disabled={disabled}
              onChange={(value) => onSettingsChange({ width: value })}
            />

            <div className="flex items-center justify-between gap-3">
              <div>
                <Label
                  htmlFor="lock-logo-aspect"
                  className="text-[0.8125rem] font-medium"
                >
                  Keep logo proportions
                </Label>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Height follows the logo&rsquo;s own shape on every photo.
                </p>
              </div>
              <Switch
                id="lock-logo-aspect"
                checked={settings.lockAspect}
                onCheckedChange={(checked) => onSettingsChange({ lockAspect: checked })}
                disabled={disabled}
              />
            </div>

            <SliderRow
              label="Height"
              display={
                settings.lockAspect
                  ? "Auto"
                  : `${Math.round(settings.height * 100)}%`
              }
              value={settings.height}
              min={limits.minHeight}
              max={limits.maxHeight}
              step={limits.sizeStep}
              disabled={disabled || settings.lockAspect}
              onChange={(value) => onSettingsChange({ height: value })}
            />
          </div>

          <p className="mt-3 text-[0.6875rem] leading-relaxed text-muted-foreground">
            Width is a share of each photo&rsquo;s width
            {settings.lockAspect ? "." : "; height is a share of its height."}
          </p>
        </div>

        {/* Opacity + rotation */}
        <div className="grid gap-4 rounded-2xl border border-border bg-background/60 p-3.5">
          <SliderRow
            label="Opacity"
            display={`${Math.round(settings.opacity * 100)}%`}
            value={settings.opacity}
            min={limits.minOpacity}
            max={limits.maxOpacity}
            step={limits.opacityStep}
            disabled={disabled}
            onChange={(value) => onSettingsChange({ opacity: value })}
          />
          <SliderRow
            label="Rotation"
            display={`${Math.round(settings.rotation)}°`}
            value={settings.rotation}
            min={limits.minRotation}
            max={limits.maxRotation}
            step={limits.rotationStep}
            disabled={disabled}
            onChange={(value) => onSettingsChange({ rotation: value })}
          />
        </div>
      </div>
    </SetupSection>
  );
}
