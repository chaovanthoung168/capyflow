"use client";

import * as React from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  Italic,
  Loader2,
  Move,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  FieldError,
  SetupSection,
} from "@/features/invitations/components/setup-section";
import {
  STYLE_LIMITS,
  TEXT_COLOR_PRESETS,
  normalizeHexColor,
} from "@/lib/invitation/config";
import {
  CUSTOM_FONT_ACCEPT,
  INVITATION_FONTS,
  resolveInvitationFontFamily,
} from "@/lib/invitation/fonts";
import { cn } from "@/lib/utils";
import type {
  CustomFont,
  EditScope,
  InvitationShadow,
  InvitationTextStyle,
  TemplateAsset,
  TextAlignment,
} from "@/types/invitation";

interface StyleControlsProps {
  /** Style shown in the controls: shared style or the selected guest's copy. */
  style: InvitationTextStyle;
  template: TemplateAsset | null;
  disabled: boolean;
  scope: EditScope;
  guestName: string | null;
  hasOverride: boolean;
  customFonts: CustomFont[];
  fontLoading: boolean;
  fontError: string | null;
  onAddFont: (file: File) => void;
  onRemoveFont: (id: string) => void;
  onScopeChange: (scope: EditScope) => void;
  onStyleChange: (patch: Partial<InvitationTextStyle>) => void;
  onShadowChange: (patch: Partial<InvitationShadow>) => void;
  onReset: () => void;
}

const ALIGNMENTS: Array<{
  value: TextAlignment;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { value: "left", label: "Align left", icon: AlignLeft },
  { value: "center", label: "Align center", icon: AlignCenter },
  { value: "right", label: "Align right", icon: AlignRight },
];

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

function distanceLabel(ratio: number, template: TemplateAsset | null, signed = false) {
  if (template) {
    const px = ratio * template.width;
    const rounded = Math.abs(px) < 10 ? Math.round(px * 10) / 10 : Math.round(px);
    const prefix = signed && rounded > 0 ? "+" : "";
    return `${prefix}${rounded} px`;
  }
  const percent = Math.round(ratio * 1000) / 10;
  const prefix = signed && percent > 0 ? "+" : "";
  return `${prefix}${percent}%`;
}

export function StyleControls({
  style,
  template,
  disabled,
  scope,
  guestName,
  hasOverride,
  customFonts,
  fontLoading,
  fontError,
  onAddFont,
  onRemoveFont,
  onScopeChange,
  onStyleChange,
  onShadowChange,
  onReset,
}: StyleControlsProps) {
  const currentColor = normalizeHexColor(style.color);
  const editingGuest = scope === "guest" && Boolean(guestName);
  const showReset = scope === "all" || hasOverride;
  const fontPickerDisabled = disabled || fontLoading;

  const handleFontFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onAddFont(file);
  };

  return (
    <SetupSection
      step={3}
      title="Style the name"
      description="Type, color, and placement. Every change shows up in the preview right away."
      action={
        showReset ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="-mt-1.5 -mr-2 h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
            onClick={onReset}
            disabled={disabled}
            title={
              editingGuest
                ? "Return this guest to the shared style"
                : "Reset the shared style to defaults"
            }
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            {editingGuest ? "Reset guest" : "Reset"}
          </Button>
        ) : undefined
      }
    >
      <div className="space-y-6">
        {/* Editing target */}
        <div className="rounded-2xl border border-border bg-background/60 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[0.8125rem] font-semibold text-foreground">
              Apply changes to
            </p>
            {editingGuest && hasOverride ? (
              <span className="inline-flex items-center rounded-full bg-sky px-2 py-0.5 text-[0.6875rem] font-semibold text-espresso">
                Custom style
              </span>
            ) : null}
          </div>

          <div
            className="mt-2.5 grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1"
            role="group"
            aria-label="Apply style changes to"
          >
            <button
              type="button"
              aria-pressed={scope === "all"}
              disabled={disabled}
              onClick={() => onScopeChange("all")}
              className={cn(
                "flex h-9 items-center justify-center rounded-lg px-2 text-[0.8125rem] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                scope === "all"
                  ? "bg-card text-foreground shadow-[0_1px_3px_rgba(68,41,28,0.14)]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              All guests
            </button>
            <button
              type="button"
              aria-pressed={scope === "guest"}
              disabled={disabled || !guestName}
              onClick={() => onScopeChange("guest")}
              title={
                guestName
                  ? `Edit only ${guestName}'s invitation`
                  : "Add a guest list or pick a guest first"
              }
              className={cn(
                "flex h-9 items-center justify-center rounded-lg px-2 text-[0.8125rem] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                scope === "guest"
                  ? "bg-card text-foreground shadow-[0_1px_3px_rgba(68,41,28,0.14)]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              This guest only
            </button>
          </div>

          {editingGuest && guestName ? (
            <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
              {hasOverride
                ? `${guestName} has a custom style. Only this invitation uses it.`
                : `Changes apply to ${guestName} only. Everyone else keeps the shared style.`}
            </p>
          ) : hasOverride && guestName ? (
            <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
              {guestName} has custom styling, so shared edits won&rsquo;t change that
              invitation.{" "}
              <button
                type="button"
                onClick={() => onScopeChange("guest")}
                disabled={disabled}
                className="font-semibold text-primary underline underline-offset-2 hover:text-primary/80 disabled:opacity-60"
              >
                Edit this guest
              </button>
            </p>
          ) : (
            <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
              Every invitation uses these shared settings.
            </p>
          )}
        </div>

        {/* Typeface */}
        <div>
          <p className="text-[0.8125rem] font-semibold text-foreground">Typeface</p>
          <div
            role="group"
            aria-label="Built-in typefaces"
            className="mt-2.5 grid grid-cols-2 gap-2.5"
          >
            {INVITATION_FONTS.map((font) => {
              const selected = style.fontId === font.id;
              const wide = font.id === "great-vibes";
              return (
                <button
                  key={font.id}
                  type="button"
                  aria-pressed={selected}
                  disabled={disabled}
                  onClick={() => onStyleChange({ fontId: font.id })}
                  className={cn(
                    "relative rounded-2xl border px-3.5 py-3 text-left transition-[border-color,background-color,box-shadow] duration-200",
                    selected
                      ? "border-primary bg-secondary shadow-[inset_0_0_0_1px_var(--primary)]"
                      : "border-border bg-background/50 hover:border-primary/40 hover:bg-secondary/50",
                    wide && "col-span-2",
                    disabled && "cursor-not-allowed opacity-60",
                  )}
                >
                  <span
                    className={cn(
                      wide ? "flex items-center gap-4" : "block",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "block text-[1.85rem] leading-none text-foreground",
                        font.className,
                        wide && "text-[2.15rem]",
                      )}
                    >
                      Aa
                    </span>
                    <span className={cn("block min-w-0", !wide && "mt-2.5")}>
                      <span className="block truncate text-xs font-semibold text-foreground">
                        {font.label}
                      </span>
                      <span className="mt-0.5 block truncate text-[0.6875rem] text-muted-foreground">
                        {font.kind}
                      </span>
                    </span>
                  </span>
                  {selected ? (
                    <span className="absolute top-2.5 right-2.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {customFonts.length > 0 ? (
            <div className="mt-3.5">
              <p className="text-xs font-medium text-muted-foreground">Your fonts</p>
              <ul className="mt-2 space-y-2" aria-label="Your fonts">
                {customFonts.map((font) => {
                  const selected = style.fontId === font.id;
                  return (
                    <li
                      key={font.id}
                      className={cn(
                        "flex items-center gap-1 rounded-2xl border p-1.5 transition-colors",
                        selected
                          ? "border-primary bg-secondary shadow-[inset_0_0_0_1px_var(--primary)]"
                          : "border-border bg-background/50",
                      )}
                    >
                      <button
                        type="button"
                        aria-pressed={selected}
                        aria-label={`Use ${font.label}`}
                        disabled={disabled}
                        onClick={() => onStyleChange({ fontId: font.id })}
                        title={`Use ${font.label}`}
                        className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-1.5 text-left disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <span
                          aria-hidden="true"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-card text-[1.5rem] leading-none text-foreground ring-1 ring-border"
                          style={{ fontFamily: resolveInvitationFontFamily(font.id) }}
                        >
                          Aa
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold text-foreground">
                            {font.label}
                          </span>
                          <span className="mt-0.5 block truncate text-[0.6875rem] text-muted-foreground">
                            {font.fileName}
                          </span>
                        </span>
                        {selected ? (
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                          </span>
                        ) : null}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveFont(font.id)}
                        disabled={disabled}
                        aria-label={`Remove ${font.label}`}
                        title="Remove font"
                        className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}

          <label
            htmlFor="invitation-font-upload"
            className={cn(
              "mt-2.5 flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-input bg-background/40 px-3.5 py-3 transition-colors duration-200 hover:border-primary/50 hover:bg-secondary/50 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
              fontPickerDisabled && "pointer-events-none opacity-60",
            )}
          >
            <input
              id="invitation-font-upload"
              type="file"
              accept={CUSTOM_FONT_ACCEPT}
              className="sr-only"
              disabled={fontPickerDisabled}
              onChange={handleFontFileChange}
            />
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"
            >
              {fontLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[0.8125rem] font-semibold text-foreground">
                {fontLoading ? "Reading your font…" : "Add your own font"}
              </span>
              <span className="mt-0.5 block text-[0.6875rem] leading-relaxed text-muted-foreground">
                TTF, OTF, WOFF, or WOFF2, up to 10 MB. Stays in this browser.
              </span>
            </span>
          </label>

          {fontError ? <FieldError>{fontError}</FieldError> : null}
        </div>

        {/* Size */}
        <SliderRow
          label="Size"
          display={
            template
              ? `${Math.round(style.fontSize * template.width)} px`
              : `${(style.fontSize * 100).toFixed(1)}% of width`
          }
          value={style.fontSize}
          min={STYLE_LIMITS.minFontSize}
          max={STYLE_LIMITS.maxFontSize}
          step={STYLE_LIMITS.fontSizeStep}
          disabled={disabled}
          onChange={(value) => onStyleChange({ fontSize: value })}
        />

        {/* Color */}
        <div>
          <p className="text-[0.8125rem] font-semibold text-foreground">Color</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2.5">
            <label
              className="relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-border bg-card transition-transform hover:scale-105 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring"
              title="Pick a custom color"
            >
              <span
                aria-hidden="true"
                className="absolute inset-1 rounded-full ring-1 ring-black/10 ring-inset"
                style={{ backgroundColor: currentColor }}
              />
              <input
                type="color"
                value={currentColor}
                disabled={disabled}
                onChange={(event) => onStyleChange({ color: event.target.value })}
                className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                aria-label="Custom text color"
              />
            </label>

            <span className="w-[4.4rem] text-xs font-medium tracking-wide text-muted-foreground uppercase tabular-nums">
              {currentColor}
            </span>

            <div className="ml-auto flex items-center gap-1.5" role="group" aria-label="Color presets">
              {TEXT_COLOR_PRESETS.map((preset) => {
                const selected = currentColor === normalizeHexColor(preset.value);
                return (
                  <button
                    key={preset.value}
                    type="button"
                    aria-label={`Use ${preset.name}`}
                    aria-pressed={selected}
                    title={preset.name}
                    disabled={disabled}
                    onClick={() => onStyleChange({ color: preset.value })}
                    className={cn(
                      "size-6 rounded-full ring-1 ring-black/15 transition-transform hover:scale-110 disabled:cursor-not-allowed disabled:opacity-60",
                      selected &&
                        "ring-2 ring-primary ring-offset-2 ring-offset-card",
                    )}
                    style={{ backgroundColor: preset.value }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Weight, slant, alignment */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-[0.8125rem] font-semibold text-foreground">Style</p>
            <div className="mt-2.5 flex rounded-xl bg-secondary p-1" role="group" aria-label="Font style">
              <button
                type="button"
                aria-label="Bold"
                aria-pressed={style.bold}
                title="Bold"
                disabled={disabled}
                onClick={() => onStyleChange({ bold: !style.bold })}
                className={cn(
                  "flex h-9 flex-1 items-center justify-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                  style.bold
                    ? "bg-card text-foreground shadow-[0_1px_3px_rgba(68,41,28,0.14)]"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Bold className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Italic"
                aria-pressed={style.italic}
                title="Italic"
                disabled={disabled}
                onClick={() => onStyleChange({ italic: !style.italic })}
                className={cn(
                  "flex h-9 flex-1 items-center justify-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                  style.italic
                    ? "bg-card text-foreground shadow-[0_1px_3px_rgba(68,41,28,0.14)]"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Italic className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div>
            <p className="text-[0.8125rem] font-semibold text-foreground">Alignment</p>
            <div className="mt-2.5 flex rounded-xl bg-secondary p-1" role="group" aria-label="Text alignment">
              {ALIGNMENTS.map((alignment) => {
                const Icon = alignment.icon;
                const selected = style.align === alignment.value;
                return (
                  <button
                    key={alignment.value}
                    type="button"
                    aria-label={alignment.label}
                    aria-pressed={selected}
                    title={alignment.label}
                    disabled={disabled}
                    onClick={() => onStyleChange({ align: alignment.value })}
                    className={cn(
                      "flex h-9 flex-1 items-center justify-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                      selected
                        ? "bg-card text-foreground shadow-[0_1px_3px_rgba(68,41,28,0.14)]"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Shadow */}
        <div className="rounded-2xl border border-border bg-background/50 p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <Label htmlFor="text-shadow-toggle" className="text-[0.8125rem] font-medium">
                Text shadow
              </Label>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Keeps the name readable over busy artwork.
              </p>
            </div>
            <Switch
              id="text-shadow-toggle"
              checked={style.shadow.enabled}
              onCheckedChange={(checked) => onShadowChange({ enabled: checked })}
              disabled={disabled}
            />
          </div>

          {style.shadow.enabled ? (
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3.5 border-t border-border pt-4">
              <SliderRow
                label="Opacity"
                display={`${Math.round(style.shadow.opacity * 100)}%`}
                value={style.shadow.opacity}
                min={STYLE_LIMITS.minShadowOpacity}
                max={STYLE_LIMITS.maxShadowOpacity}
                step={STYLE_LIMITS.shadowOpacityStep}
                disabled={disabled}
                onChange={(value) => onShadowChange({ opacity: value })}
              />
              <SliderRow
                label="Blur"
                display={distanceLabel(style.shadow.blur, template)}
                value={style.shadow.blur}
                min={STYLE_LIMITS.minShadowBlur}
                max={STYLE_LIMITS.maxShadowBlur}
                step={STYLE_LIMITS.shadowBlurStep}
                disabled={disabled}
                onChange={(value) => onShadowChange({ blur: value })}
              />
              <SliderRow
                label="Offset X"
                display={distanceLabel(style.shadow.offsetX, template, true)}
                value={style.shadow.offsetX}
                min={STYLE_LIMITS.minShadowOffset}
                max={STYLE_LIMITS.maxShadowOffset}
                step={STYLE_LIMITS.shadowOffsetStep}
                disabled={disabled}
                onChange={(value) => onShadowChange({ offsetX: value })}
              />
              <SliderRow
                label="Offset Y"
                display={distanceLabel(style.shadow.offsetY, template, true)}
                value={style.shadow.offsetY}
                min={STYLE_LIMITS.minShadowOffset}
                max={STYLE_LIMITS.maxShadowOffset}
                step={STYLE_LIMITS.shadowOffsetStep}
                disabled={disabled}
                onChange={(value) => onShadowChange({ offsetY: value })}
              />
            </div>
          ) : null}
        </div>

        {/* Placement */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <p className="text-[0.8125rem] font-semibold text-foreground">Placement</p>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Move className="size-3.5" aria-hidden="true" />
              Or drag the name on the preview
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3.5">
            <SliderRow
              label="X position"
              display={`${Math.round(style.x * 100)}%`}
              value={style.x}
              min={0}
              max={1}
              step={0.001}
              disabled={disabled}
              onChange={(value) => onStyleChange({ x: value })}
            />
            <SliderRow
              label="Y position"
              display={`${Math.round(style.y * 100)}%`}
              value={style.y}
              min={0}
              max={1}
              step={0.001}
              disabled={disabled}
              onChange={(value) => onStyleChange({ y: value })}
            />
            <div className="col-span-2">
              <SliderRow
                label="Rotation"
                display={`${Math.round(style.rotation)}°`}
                value={style.rotation}
                min={STYLE_LIMITS.minRotation}
                max={STYLE_LIMITS.maxRotation}
                step={STYLE_LIMITS.rotationStep}
                disabled={disabled}
                onChange={(value) => onStyleChange({ rotation: value })}
              />
            </div>
          </div>
        </div>
      </div>
    </SetupSection>
  );
}
