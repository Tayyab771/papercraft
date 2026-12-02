"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  FileImage,
  ImagePlus,
  Palette,
  RefreshCw,
  Ruler,
  Scissors,
  Sliders,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { PRESET_LIST } from "@/data/presets";
import { getSheetsForScale, useLiveMeshStats } from "@/lib/templateUtils";
import {
  ColorMode,
  DetailLevel,
  ModelArchetypeId,
  ModelPreset,
  PaletteColors,
  PaperSize,
  UploadedImageInfo,
} from "@/types/papercraft";

interface ControlSidebarProps {
  activePreset: ModelPreset;
  onSelectPreset: (id: ModelArchetypeId) => void;
  uploadedImage: UploadedImageInfo | null;
  onUploadFile: (file: File) => Promise<void>;
  onClearUpload: () => void;
  useUploadedPalette: boolean;
  onToggleUploadedPalette: (val: boolean) => void;
  activePalette: PaletteColors;
  detailLevel: DetailLevel;
  onChangeDetailLevel: (d: DetailLevel) => void;
  paperSize: PaperSize;
  onChangePaperSize: (p: PaperSize) => void;
  scaleCm: number;
  onChangeScaleCm: (s: number) => void;
  colorMode: ColorMode;
  onChangeColorMode: (c: ColorMode) => void;
  isGenerating: boolean;
  hasGenerated: boolean;
  onGenerate: () => void;
}

export function ControlSidebar({
  activePreset,
  onSelectPreset,
  uploadedImage,
  onUploadFile,
  onClearUpload,
  useUploadedPalette,
  onToggleUploadedPalette,
  activePalette,
  detailLevel,
  onChangeDetailLevel,
  paperSize,
  onChangePaperSize,
  scaleCm,
  onChangeScaleCm,
  colorMode,
  onChangeColorMode,
  isGenerating,
  hasGenerated,
  onGenerate,
}: ControlSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState(true);

  const stats = useLiveMeshStats(activePreset, detailLevel);
  const sheets = useMemo(
    () => getSheetsForScale(activePreset, scaleCm),
    [activePreset, scaleCm]
  );

  const scaleMultiplier = scaleCm / 22;
  const estimatedMinutes = Math.round(
    activePreset.baseEstMinutes *
      (detailLevel === "low" ? 0.8 : detailLevel === "medium" ? 1 : 1.35) *
      (0.85 + scaleMultiplier * 0.2)
  );

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith("image/")) {
      setUploadError("Please select a valid PNG, JPG, or WEBP image.");
      return;
    }
    setUploadError(null);
    try {
      await onUploadFile(file);
    } catch {
      setUploadError("Unable to read that image file. Try another PNG or JPG.");
    }
  };

  return (
    <aside className="no-print flex w-full shrink-0 flex-col border-b border-[#DFE7E2] bg-white md:w-[300px] md:border-b-0 md:border-r lg:w-[336px] xl:w-[360px]">
      {/* Mobile-only collapsible header bar */}
      <div className="flex items-center justify-between border-b border-[#DFE7E2] bg-[#F6F8F7] px-4 py-2.5 md:hidden">
        <span className="flex items-center gap-2 text-xs font-bold text-[#111C18]">
          <Sliders className="h-3.5 w-3.5 text-emerald-600" />
          Studio Controls · {activePreset.name}
        </span>
        <button
          type="button"
          onClick={() => setMobileExpanded((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#DCE5DF] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#111C18]"
        >
          {mobileExpanded ? (
            <>
              Hide <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Configure <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>

      <div
        className={`flex-1 space-y-5 overflow-y-auto p-4 sm:p-5 ${
          mobileExpanded ? "block" : "hidden md:block"
        }`}
      >
        {/* Section 1: Reference Image Input */}
        <section>
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <FileImage className="h-3.5 w-3.5 text-emerald-600" />
              1. Reference Image
            </h2>
            {uploadedImage && (
              <button
                type="button"
                onClick={() => {
                  setUploadError(null);
                  onClearUpload();
                }}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 hover:text-rose-700"
              >
                <Trash2 className="h-3 w-3" />
                Remove
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => {
              void handleFiles(e.target.files);
              e.target.value = "";
            }}
          />

          {/* Dropzone / Active Preview */}
          {uploadedImage ? (
            <div className="overflow-hidden rounded-xl border border-[#DCE5DF] bg-[#F6F8F7] shadow-2xs">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-alpha-checker">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={uploadedImage.url}
                  alt={uploadedImage.name}
                  className="h-full w-full object-contain p-2"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-[#0F1A17]/85 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs transition hover:bg-[#0F1A17]"
                >
                  <ImagePlus className="h-3 w-3 text-emerald-300" />
                  Replace
                </button>
              </div>
              <div className="space-y-2 border-t border-[#DFE7E2] bg-white p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-semibold text-[#111C18]">
                    {uploadedImage.name}
                  </p>
                  <span className="shrink-0 rounded bg-[#F2F6F4] px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                    {uploadedImage.width}×{uploadedImage.height} · {uploadedImage.sizeLabel}
                  </span>
                </div>

                {/* Extracted Palette Bar */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-slate-500">Extracted:</span>
                    <div className="flex items-center -space-x-1">
                      {Object.values(uploadedImage.palette).map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          title={hex}
                          className="h-4 w-4 rounded-full border border-white shadow-xs"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleUploadedPalette(!useUploadedPalette)}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                      useUploadedPalette
                        ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                        : "bg-[#F2F6F4] text-slate-600 hover:bg-[#E2EAE4]"
                    }`}
                  >
                    {useUploadedPalette ? "Colors Applied" : "Use Preset Colors"}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                void handleFiles(e.dataTransfer.files);
              }}
              className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition ${
                isDragging
                  ? "border-emerald-500 bg-emerald-50/70"
                  : "border-[#DCE5DF] bg-[#F8FAF9] hover:border-emerald-400 hover:bg-emerald-50/35"
              }`}
            >
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-emerald-600 shadow-xs ring-1 ring-[#DCE5DF] transition group-hover:scale-105">
                <UploadCloud className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold text-[#111C18]">
                Drop a photo or click to upload
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                PNG, JPG, WEBP · Auto-extracts palette &amp; mesh
              </p>
            </div>
          )}

          {uploadError && (
            <div className="mt-2 flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-medium text-rose-700">
              <span>{uploadError}</span>
              <button
                type="button"
                onClick={() => setUploadError(null)}
                className="ml-2 text-rose-500 hover:text-rose-800"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Sample Reference Presets */}
          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">
                {uploadedImage ? "Target 3D Geometry Archetype" : "Or try a sample reference"}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {PRESET_LIST.map((preset) => {
                const isSelected = preset.id === activePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset.id)}
                    className={`group relative overflow-hidden rounded-lg border p-1.5 text-left transition ${
                      isSelected
                        ? "border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500/30"
                        : "border-[#DFE7E2] bg-white hover:border-emerald-300"
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden rounded bg-[#F6F8F7]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={preset.thumbnailSvg}
                        alt={preset.name}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-1">
                      <span className="truncate text-[11px] font-semibold text-[#111C18]">
                        {preset.id === "fox"
                          ? "Fox"
                          : preset.id === "stag"
                          ? "Stag"
                          : "Owl"}
                      </span>
                      {isSelected && (
                        <Check className="h-3 w-3 shrink-0 text-emerald-600" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <hr className="border-[#EEF3F0]" />

        {/* Section 2: Mesh & Unfold Parameters */}
        <section className="space-y-4">
          <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Sliders className="h-3.5 w-3.5 text-emerald-600" />
            2. Mesh &amp; Sheet Config
          </h2>

          {/* Polygon Detail */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-[#111C18]">Polygon Facet Detail</span>
              <span className="font-mono text-[11px] text-slate-500">
                {stats.triangles} tris
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-[#EEF3F0] p-1">
              {(["low", "medium", "high"] as DetailLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => onChangeDetailLevel(level)}
                  className={`rounded-md py-1.5 text-xs font-medium capitalize transition ${
                    detailLevel === level
                      ? "bg-white text-[#111C18] shadow-2xs"
                      : "text-slate-600 hover:text-[#111C18]"
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* Paper Format */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-[#111C18]">Print Paper Format</span>
              <span className="text-[11px] text-slate-500">
                {activePreset.paperWeightGsm} gsm
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-[#EEF3F0] p-1">
              {(["A4", "Letter"] as PaperSize[]).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => onChangePaperSize(size)}
                  className={`rounded-md py-1.5 text-xs font-medium transition ${
                    paperSize === size
                      ? "bg-white text-[#111C18] shadow-2xs"
                      : "text-slate-600 hover:text-[#111C18]"
                  }`}
                >
                  {size === "A4" ? "A4 (210×297 mm)" : "US Letter (8.5×11\")"}
                </button>
              ))}
            </div>
          </div>

          {/* Target Height Slider */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-[#111C18]">
                <Ruler className="h-3.5 w-3.5 text-slate-400" />
                Assembled Height
              </span>
              <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-800">
                {scaleCm} cm
              </span>
            </div>
            <input
              type="range"
              min={14}
              max={36}
              step={1}
              value={scaleCm}
              onChange={(e) => onChangeScaleCm(Number(e.target.value))}
              className="studio-slider w-full"
              aria-label="Assembled height in centimeters"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
              <span>14 cm (Mini)</span>
              <span>22 cm (Std)</span>
              <span>36 cm (Large)</span>
            </div>
          </div>

          {/* Cardstock Finish / Color Mode */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-[#111C18]">
                <Palette className="h-3.5 w-3.5 text-slate-400" />
                Surface &amp; Template Style
              </span>
              <div className="flex items-center gap-1">
                {[
                  activePalette.primary,
                  activePalette.secondary,
                  activePalette.detail,
                ].map((hex, i) => (
                  <span
                    key={`${hex}-${i}`}
                    className="h-3 w-3 rounded-full border border-[#DCE5DF]"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-[#EEF3F0] p-1">
              {(
                [
                  { id: "palette", label: "Colored" },
                  { id: "cardstock", label: "White DIY" },
                  { id: "blueprint", label: "Blueprint" },
                ] as { id: ColorMode; label: string }[]
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onChangeColorMode(mode.id)}
                  className={`rounded-md py-1.5 text-xs font-medium transition ${
                    colorMode === mode.id
                      ? "bg-white text-[#111C18] shadow-2xs"
                      : "text-slate-600 hover:text-[#111C18]"
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3: Live Spec Summary */}
        <section className="rounded-xl border border-[#DCE5DF] bg-[#F8FAF9] p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <Scissors className="h-3 w-3 text-emerald-600" />
              Craft Output Estimate
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 ring-1 ring-emerald-200/80">
              {activePreset.difficulty}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-lg bg-white px-2.5 py-2 ring-1 ring-[#E2EAE4]">
              <div className="text-[11px] text-slate-500">Parts / Tabs</div>
              <div className="mt-0.5 font-mono font-semibold text-[#111C18]">
                {activePreset.parts.length} parts · {stats.glueTabs} tabs
              </div>
            </div>
            <div className="rounded-lg bg-white px-2.5 py-2 ring-1 ring-[#E2EAE4]">
              <div className="text-[11px] text-slate-500">Sheets / Time</div>
              <div className="mt-0.5 font-mono font-semibold text-[#111C18]">
                {sheets.length} {paperSize} · ~{estimatedMinutes}m
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Sticky Primary Generation CTA */}
      <div className="border-t border-[#DFE7E2] bg-white p-4">
        <button
          type="button"
          disabled={isGenerating}
          onClick={onGenerate}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F1A17] via-emerald-800 to-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-900/15 transition hover:from-emerald-800 hover:to-emerald-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin text-emerald-300" />
              Synthesizing Mesh &amp; Unfold...
            </>
          ) : hasGenerated ? (
            <>
              <Sparkles className="h-4 w-4 text-emerald-300" />
              Re-Generate 3D &amp; Template
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 text-emerald-300" />
              Generate 3D &amp; Unfold
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
