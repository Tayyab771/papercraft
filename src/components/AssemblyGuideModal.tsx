"use client";

import React from "react";
import { BookOpen, Keyboard, Layers, Scissors, Sparkles, X } from "lucide-react";

interface AssemblyGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  paperWeightGsm: number;
}

export function AssemblyGuideModal({
  isOpen,
  onClose,
  paperWeightGsm,
}: AssemblyGuideModalProps) {
  if (!isOpen) return null;

  const steps = [
    {
      num: "01",
      title: "Print at 100% Scale",
      desc: `Print onto ${paperWeightGsm}–220 gsm matte cardstock. Keep printer scaling set to "Actual Size" (100%) so edge pair IDs align cleanly.`,
    },
    {
      num: "02",
      title: "Score Fold Lines First",
      desc: "Before cutting pieces loose, use a ruler and empty ballpoint pen or bone folder to lightly score dashed (Mountain) and dash-dot (Valley) lines.",
    },
    {
      num: "03",
      title: "Cut Perimeter & Fold",
      desc: "Cut along solid dark perimeter lines. Fold Mountain lines away from the printed face (ridge out) and Valley lines inward.",
    },
    {
      num: "04",
      title: "Match Edge Numbers & Glue",
      desc: "Apply fast-tack PVA craft glue to numbered trapezoidal tabs (#1 → #1, #2 → #2) and hold 10 seconds per seam. Work head-to-tail.",
    },
  ];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0F1A17]/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#DCE5DF] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#EEF3F0] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <BookOpen className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#111C18]">
                Papercraft Assembly &amp; Studio Guide
              </h3>
              <p className="text-xs text-slate-500">
                Line notation, cardstock recommendations &amp; keyboard shortcuts
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#F2F6F4] hover:text-[#111C18]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6 max-h-[80vh] overflow-y-auto">
          {/* Cut & Fold Legend */}
          <div className="rounded-xl border border-[#DCE5DF] bg-[#F8FAF9] p-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
              <Scissors className="h-3.5 w-3.5 text-emerald-600" />
              Template Line Legend
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-white p-3 ring-1 ring-[#E2EAE4]">
                <div className="mb-1.5 h-0.5 w-12 bg-[#111C18]" />
                <div className="text-xs font-semibold text-[#111C18]">
                  Solid Cut Line
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Outer silhouette &amp; tab borders to cut cleanly.
                </p>
              </div>
              <div className="rounded-lg bg-white p-3 ring-1 ring-[#E2EAE4]">
                <div className="mb-1.5 w-12 border-t-2 border-dashed border-amber-600" />
                <div className="text-xs font-semibold text-[#111C18]">
                  Mountain Fold
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Crease outward so ridge points toward you.
                </p>
              </div>
              <div className="rounded-lg bg-white p-3 ring-1 ring-[#E2EAE4]">
                <div className="mb-1.5 w-12 border-t-2 border-dotted border-emerald-600" />
                <div className="text-xs font-semibold text-[#111C18]">
                  Valley Fold
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Crease inward to form a recessed dihedral angle.
                </p>
              </div>
            </div>
          </div>

          {/* 4 Assembly Steps */}
          <div>
            <div className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
              <Layers className="h-3.5 w-3.5 text-emerald-600" />
              4-Step Build Workflow
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {steps.map((s) => (
                <div
                  key={s.num}
                  className="rounded-xl border border-[#DCE5DF] p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#0F1A17] px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                      {s.num}
                    </span>
                    <h4 className="text-xs font-bold text-[#111C18]">{s.title}</h4>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {s.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Studio Shortcuts */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-xs">
            <div className="flex items-center gap-2 font-semibold text-emerald-950">
              <Keyboard className="h-4 w-4 text-emerald-700" />
              Studio Shortcuts
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-emerald-950/80">
              <span>
                <kbd className="rounded border border-emerald-200 bg-white px-1.5 py-0.5 font-mono font-semibold">
                  Space
                </kbd>{" "}
                Play/Pause Unfold
              </span>
              <span>
                <kbd className="rounded border border-emerald-200 bg-white px-1.5 py-0.5 font-mono font-semibold">
                  1 / 2 / 3
                </kbd>{" "}
                3D / Split / 2D View
              </span>
              <span>
                <kbd className="rounded border border-emerald-200 bg-white px-1.5 py-0.5 font-mono font-semibold">
                  R
                </kbd>{" "}
                Reset Camera
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#EEF3F0] bg-[#F8FAF9] px-6 py-3">
          <span className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            Tip: Click any piece in 3D or 2D to inspect its fold creases.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#0F1A17] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
