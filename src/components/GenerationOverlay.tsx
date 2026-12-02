"use client";

import React from "react";
import { CheckCircle2, Cpu, FastForward, Loader2 } from "lucide-react";
import { GENERATION_STAGES } from "@/data/presets";
import { useLiveMeshStats } from "@/lib/templateUtils";
import { DetailLevel, ModelPreset, UploadedImageInfo } from "@/types/papercraft";

interface GenerationOverlayProps {
  progress: number;
  activePreset: ModelPreset;
  uploadedImage: UploadedImageInfo | null;
  detailLevel: DetailLevel;
  onSkip: () => void;
}

export function GenerationOverlay({
  progress,
  activePreset,
  uploadedImage,
  detailLevel,
  onSkip,
}: GenerationOverlayProps) {
  const stats = useLiveMeshStats(activePreset, detailLevel);

  const currentStageIndex = GENERATION_STAGES.findIndex(
    (s) => progress < s.targetProgress
  );
  const activeStageIdx =
    currentStageIndex === -1 ? GENERATION_STAGES.length - 1 : currentStageIndex;
  const currentStage = GENERATION_STAGES[activeStageIdx];

  const previewSrc = uploadedImage ? uploadedImage.url : activePreset.thumbnailSvg;

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0F1A17]/50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#DCE5DF] bg-white shadow-2xl">
        {/* Top Banner */}
        <div className="flex items-center justify-between border-b border-[#EEF3F0] bg-[#F8FAF9] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F1A17] text-emerald-400">
              <Cpu className="h-4 w-4 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#111C18]">
                PaperCraft Mesh &amp; Unfold Pipeline
              </h3>
              <p className="text-[11px] text-slate-500">
                Target: {activePreset.name} · {detailLevel.toUpperCase()} density
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="inline-flex items-center gap-1 rounded-lg border border-[#DCE5DF] bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-[#F2F6F4] hover:text-[#111C18]"
          >
            <FastForward className="h-3.5 w-3.5" />
            Skip
          </button>
        </div>

        {/* Visual Pipeline Comparison */}
        <div className="grid grid-cols-2 gap-3 bg-studio-grid p-5">
          <div className="relative overflow-hidden rounded-xl border border-[#DCE5DF] bg-white p-2 shadow-2xs">
            <span className="absolute left-2.5 top-2.5 z-10 rounded bg-[#0F1A17]/80 px-1.5 py-0.5 text-[10px] font-medium text-white">
              Source Input
            </span>
            <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-alpha-checker">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewSrc}
                alt="Reference input"
                className="h-full w-full object-contain"
              />
            </div>
          </div>

          <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-xl border border-emerald-900/20 bg-[#0F1A17] p-2 text-emerald-300 shadow-2xs">
            <span className="absolute left-2.5 top-2.5 rounded bg-emerald-600/90 px-1.5 py-0.5 text-[10px] font-medium text-white">
              Solver Telemetry
            </span>
            <svg
              viewBox="0 0 120 90"
              className="mt-2 h-24 w-32 stroke-emerald-400"
              fill="none"
              strokeWidth="1.2"
            >
              <polygon
                points="60,10 95,35 82,78 38,78 25,35"
                className="animate-pulse fill-emerald-500/15"
              />
              <polyline points="60,10 60,78" strokeOpacity="0.65" />
              <polyline points="25,35 60,48 95,35" strokeOpacity="0.65" />
              <polyline points="38,78 60,48 82,78" strokeOpacity="0.65" />
              <line
                x1="15"
                y1={12 + ((progress * 0.7) % 68)}
                x2="105"
                y2={12 + ((progress * 0.7) % 68)}
                stroke="#6EE7B7"
                strokeWidth="1.6"
                strokeOpacity="0.9"
              />
            </svg>
            <div className="mt-1 flex gap-3 font-mono text-[10px] text-emerald-100/80">
              <span>V:{Math.round((stats.vertices * progress) / 100)}</span>
              <span>F:{Math.round((stats.triangles * progress) / 100)}</span>
              <span>Cuts:{Math.round((stats.seamCuts * progress) / 100)}</span>
            </div>
          </div>
        </div>

        {/* Progress Bar & Stages */}
        <div className="space-y-4 p-5">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-[#111C18]">
                {currentStage.label}
              </span>
              <span className="font-mono font-bold text-emerald-700">
                {Math.round(progress)}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EEF3F0]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0F1A17] via-emerald-600 to-teal-400 transition-all duration-150 ease-out"
                style={{ width: `${Math.min(100, progress)}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">{currentStage.detail}</p>
          </div>

          <div className="space-y-1.5">
            {GENERATION_STAGES.map((stage, idx) => {
              const isDone = progress >= stage.targetProgress;
              const isActive = idx === activeStageIdx && !isDone;
              return (
                <div
                  key={stage.id}
                  className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition ${
                    isDone
                      ? "bg-emerald-50/80 text-emerald-900"
                      : isActive
                      ? "bg-[#F2F6F4] text-[#111C18] font-medium ring-1 ring-emerald-200"
                      : "text-slate-400"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {isDone ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    ) : isActive ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" />
                    ) : (
                      <span className="h-3.5 w-3.5 rounded-full border border-slate-300" />
                    )}
                    <span>{stage.label}</span>
                  </div>
                  <span className="font-mono text-[10px]">
                    {isDone ? "DONE" : isActive ? "RUNNING" : "QUEUED"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
