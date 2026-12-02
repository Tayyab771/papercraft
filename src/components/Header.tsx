"use client";

import React from "react";
import {
  BookOpen,
  Download,
  Layers,
  Printer,
  Sparkles,
} from "lucide-react";
import { PRESET_LIST } from "@/data/presets";
import { ModelArchetypeId, WorkflowStep, WorkspaceViewMode } from "@/types/papercraft";

interface HeaderProps {
  projectTitle: string;
  onProjectTitleChange: (title: string) => void;
  activePresetId: ModelArchetypeId;
  onSelectPreset: (id: ModelArchetypeId) => void;
  workflowStep: WorkflowStep;
  viewMode: WorkspaceViewMode;
  onChangeViewMode: (mode: WorkspaceViewMode) => void;
  onOpenGuide: () => void;
  onOpenExport: () => void;
  onQuickPrint: () => void;
}

export function Header({
  projectTitle,
  onProjectTitleChange,
  activePresetId,
  onSelectPreset,
  workflowStep,
  viewMode,
  onChangeViewMode,
  onOpenGuide,
  onOpenExport,
  onQuickPrint,
}: HeaderProps) {
  const steps: {
    id: WorkflowStep;
    number: string;
    label: string;
    targetView?: WorkspaceViewMode;
  }[] = [
    { id: "upload", number: "1", label: "Upload Image" },
    { id: "mesh", number: "2", label: "3D & Unfold", targetView: "3d" },
    { id: "template", number: "3", label: "2D Template", targetView: "2d" },
  ];

  const handleStepClick = (step: (typeof steps)[number]) => {
    if (step.targetView) {
      onChangeViewMode(step.targetView);
    } else {
      onChangeViewMode("split");
    }
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#DFE7E2] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1680px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Brand & Editable Project Name */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-sm shadow-emerald-600/20">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="12 2 21 8.5 17.5 20 6.5 20 3 8.5 12 2" />
              <polyline points="12 2 12 20" />
              <polyline points="3 8.5 12 13 21 8.5" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-tight text-[#111C18]">
                PaperCraft AI
              </span>
              <span className="hidden rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-800 ring-1 ring-inset ring-emerald-200 sm:inline-flex items-center gap-1">
                <Sparkles className="h-2.5 w-2.5 text-emerald-600" />
                Studio
              </span>
            </div>
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => onProjectTitleChange(e.target.value)}
              aria-label="Project title"
              className="mt-0.5 block w-40 truncate rounded px-1 -ml-1 text-xs font-medium text-slate-500 transition hover:bg-[#F2F6F4] focus:bg-[#F2F6F4] focus:text-[#111C18] focus:outline-none sm:w-52"
            />
          </div>
        </div>

        {/* Center: Workflow Stepper */}
        <nav
          aria-label="Workflow steps"
          className="hidden items-center gap-1 rounded-full border border-[#DFE7E2] bg-[#F6F8F7] p-1 xl:flex"
        >
          {steps.map((step, idx) => {
            const isCurrent =
              (step.id === "upload" && workflowStep === "upload") ||
              (step.id === "mesh" && (viewMode === "3d" || viewMode === "split")) ||
              (step.id === "template" && viewMode === "2d");
            return (
              <React.Fragment key={step.id}>
                <button
                  type="button"
                  onClick={() => handleStepClick(step)}
                  className={`flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium transition ${
                    isCurrent
                      ? "bg-white text-[#111C18] shadow-xs ring-1 ring-[#DCE5DF]"
                      : "text-slate-500 hover:text-[#111C18]"
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                      isCurrent
                        ? "bg-emerald-600 text-white"
                        : "bg-[#DFE7E2] text-slate-600"
                    }`}
                  >
                    {step.number}
                  </span>
                  {step.label}
                </button>
                {idx < steps.length - 1 && (
                  <span className="h-3 w-px bg-[#DFE7E2]" aria-hidden="true" />
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Right: Quick Sample Switcher & Export / Guide Actions */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 rounded-lg border border-[#DFE7E2] bg-[#F6F8F7] p-1 lg:flex">
            <span className="px-2 text-[11px] font-medium text-slate-500 flex items-center gap-1">
              <Layers className="h-3 w-3 text-emerald-600" />
              Samples:
            </span>
            {PRESET_LIST.map((preset) => {
              const active = preset.id === activePresetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? "bg-white text-emerald-800 shadow-xs ring-1 ring-emerald-200"
                      : "text-slate-600 hover:bg-white/80 hover:text-[#111C18]"
                  }`}
                >
                  {preset.id === "fox"
                    ? "Fox"
                    : preset.id === "stag"
                    ? "Stag"
                    : "Owl"}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE5DF] bg-white px-3 py-1.5 text-xs font-medium text-[#111C18] shadow-2xs transition hover:border-emerald-300 hover:bg-[#F6F8F7]"
          >
            <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Build Guide</span>
          </button>

          <button
            type="button"
            onClick={onQuickPrint}
            title="Print A4 / Letter template sheets"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#DCE5DF] bg-white px-3 py-1.5 text-xs font-medium text-[#111C18] shadow-2xs transition hover:border-emerald-300 hover:bg-[#F6F8F7]"
          >
            <Printer className="h-3.5 w-3.5 text-slate-600" />
            <span>Print</span>
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F1A17] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
          >
            <Download className="h-3.5 w-3.5 text-emerald-300" />
            <span>Export</span>
          </button>
        </div>
      </div>
    </header>
  );
}
