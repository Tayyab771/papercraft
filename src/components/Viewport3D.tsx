"use client";

import React from "react";
import dynamic from "next/dynamic";
import {
  Box,
  Grid3x3,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Tag,
  UnfoldHorizontal,
} from "lucide-react";
import { useLiveMeshStats } from "@/lib/templateUtils";
import {
  CameraPreset,
  ColorMode,
  DetailLevel,
  ModelPreset,
  PaletteColors,
} from "@/types/papercraft";

const Viewport3DCanvas = dynamic(() => import("./Viewport3DCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#EEF3F0] text-slate-600">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
      <p className="mt-2 text-xs font-medium">Initializing WebGL 3D Studio...</p>
    </div>
  ),
});

interface Viewport3DProps {
  preset: ModelPreset;
  detailLevel: DetailLevel;
  palette: PaletteColors;
  colorMode: ColorMode;
  unfoldProgress: number;
  onChangeUnfoldProgress: (val: number) => void;
  isUnfoldPlaying: boolean;
  onToggleUnfoldPlay: () => void;
  scaleCm: number;
  showWireframe: boolean;
  onToggleWireframe: () => void;
  showLabels: boolean;
  onToggleLabels: () => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  cameraPreset: CameraPreset;
  onChangeCameraPreset: (preset: CameraPreset) => void;
  resetCameraSignal: number;
  onResetCamera: () => void;
  selectedPartId: string | null;
  onSelectPart: (partId: string | null) => void;
  onJumpToSheetPart?: (sheetNumber: number) => void;
}

export function Viewport3D({
  preset,
  detailLevel,
  palette,
  colorMode,
  unfoldProgress,
  onChangeUnfoldProgress,
  isUnfoldPlaying,
  onToggleUnfoldPlay,
  scaleCm,
  showWireframe,
  onToggleWireframe,
  showLabels,
  onToggleLabels,
  autoRotate,
  onToggleAutoRotate,
  cameraPreset,
  onChangeCameraPreset,
  resetCameraSignal,
  onResetCamera,
  selectedPartId,
  onSelectPart,
  onJumpToSheetPart,
}: Viewport3DProps) {
  const selectedPart = preset.parts.find((p) => p.id === selectedPartId) || null;
  const stats = useLiveMeshStats(preset, detailLevel);

  return (
    <div className="relative h-full min-h-[400px] w-full overflow-hidden bg-[#EEF3F0]">
      <Viewport3DCanvas
        preset={preset}
        detailLevel={detailLevel}
        palette={palette}
        colorMode={colorMode}
        unfoldProgress={unfoldProgress}
        scaleCm={scaleCm}
        showWireframe={showWireframe}
        showLabels={showLabels}
        autoRotate={autoRotate}
        cameraPreset={cameraPreset}
        resetCameraSignal={resetCameraSignal}
        selectedPartId={selectedPartId}
        onSelectPart={onSelectPart}
      />

      {/* Top HUD Bar: Model Info & Camera Controls */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-2">
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-xl border border-[#DCE5DF] bg-white/92 px-2.5 py-1.5 shadow-sm backdrop-blur-md">
            <Box className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span className="text-xs font-semibold text-[#111C18]">{preset.name}</span>
            <span className="h-3 w-px bg-[#DCE5DF]" />
            <span className="font-mono text-[11px] text-slate-500">
              {stats.triangles} tris
            </span>
          </div>

          {selectedPart && (
            <div className="pointer-events-auto max-w-[260px] rounded-xl border border-emerald-200 bg-white/95 p-3 shadow-md backdrop-blur-md">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[11px]">
                    {selectedPart.id}
                  </span>
                  {selectedPart.label}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectPart(null)}
                  className="text-[11px] font-medium text-slate-400 hover:text-slate-700"
                >
                  Clear
                </button>
              </div>
              <p className="mt-1 text-[11px] text-slate-600">
                {selectedPart.faceCount} faces · {selectedPart.tabCount} glue tabs ·{" "}
                {selectedPart.foldSummary}
              </p>
              {onJumpToSheetPart && (
                <button
                  type="button"
                  onClick={() => onJumpToSheetPart(selectedPart.sheetNumber)}
                  className="mt-2 inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100"
                >
                  View on Sheet {selectedPart.sheetNumber} →
                </button>
              )}
            </div>
          )}
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5">
          <div className="flex items-center rounded-xl border border-[#DCE5DF] bg-white/92 p-1 shadow-sm backdrop-blur-md">
            {(
              [
                { id: "perspective", label: "3D" },
                { id: "front", label: "Front" },
                { id: "side", label: "Side" },
                { id: "top", label: "Top" },
              ] as { id: CameraPreset; label: string }[]
            ).map((cam) => (
              <button
                key={cam.id}
                type="button"
                onClick={() => onChangeCameraPreset(cam.id)}
                className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                  cameraPreset === cam.id
                    ? "bg-[#0F1A17] text-white shadow-2xs"
                    : "text-slate-600 hover:bg-[#F2F6F4] hover:text-[#111C18]"
                }`}
              >
                {cam.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-[#DCE5DF] bg-white/92 p-1 shadow-sm backdrop-blur-md">
            <button
              type="button"
              onClick={onToggleWireframe}
              title="Toggle wireframe overlay"
              className={`rounded-lg p-1.5 transition ${
                showWireframe
                  ? "bg-emerald-100 text-emerald-800"
                  : "text-slate-600 hover:bg-[#F2F6F4]"
              }`}
            >
              <Grid3x3 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleLabels}
              title="Toggle 3D part ID pins"
              className={`rounded-lg p-1.5 transition ${
                showLabels
                  ? "bg-emerald-100 text-emerald-800"
                  : "text-slate-600 hover:bg-[#F2F6F4]"
              }`}
            >
              <Tag className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleAutoRotate}
              title="Toggle turntable rotation"
              className={`rounded-lg p-1.5 transition ${
                autoRotate
                  ? "bg-emerald-100 text-emerald-800"
                  : "text-slate-600 hover:bg-[#F2F6F4]"
              }`}
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onResetCamera}
              title="Reset camera view"
              className="rounded-lg p-1.5 text-slate-600 transition hover:bg-[#F2F6F4]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Floating Dock: Interactive Unfold Transition Controller */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex justify-center">
        <div className="pointer-events-auto flex w-full max-w-xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DCE5DF] bg-white/95 px-3 py-2 shadow-lg backdrop-blur-md lg:flex-nowrap lg:px-3.5 lg:py-2.5 lg:gap-3">
          <div className="flex items-center justify-between gap-2 sm:justify-start">
            <button
              type="button"
              onClick={onToggleUnfoldPlay}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700"
            >
              {isUnfoldPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Unfold
                </>
              )}
            </button>

            <span className="flex items-center gap-1 text-[11px] font-medium text-slate-500 sm:hidden">
              <UnfoldHorizontal className="h-3.5 w-3.5 text-emerald-600" />
              {Math.round(unfoldProgress * 100)}%
            </span>
          </div>

          <div className="flex flex-1 items-center gap-2.5">
            <UnfoldHorizontal className="hidden h-4 w-4 shrink-0 text-emerald-600 sm:block" />
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(unfoldProgress * 100)}
              onChange={(e) => onChangeUnfoldProgress(Number(e.target.value) / 100)}
              aria-label="Unfold progress percentage"
              className="studio-slider flex-1"
            />
            <span className="hidden w-10 text-right font-mono text-xs font-semibold text-[#111C18] sm:block">
              {Math.round(unfoldProgress * 100)}%
            </span>
          </div>

          <div className="flex items-center justify-end gap-1 rounded-lg bg-[#EEF3F0] p-0.5">
            {[
              { label: "3D", val: 0 },
              { label: "Explode", val: 0.4 },
              { label: "Flat Mat", val: 1 },
            ].map((snap) => {
              const isNear = Math.abs(unfoldProgress - snap.val) < 0.08;
              return (
                <button
                  key={snap.label}
                  type="button"
                  onClick={() => onChangeUnfoldProgress(snap.val)}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                    isNear
                      ? "bg-white text-emerald-800 shadow-2xs"
                      : "text-slate-600 hover:text-[#111C18]"
                  }`}
                >
                  {snap.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
