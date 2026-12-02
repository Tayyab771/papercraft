"use client";

import React, { useState } from "react";
import {
  Box,
  CheckCircle2,
  Download,
  FileCode2,
  FileText,
  Printer,
  X,
} from "lucide-react";
import {
  DetailLevel,
  ModelPreset,
  PaperSize,
  TemplateSheet,
} from "@/types/papercraft";

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  preset: ModelPreset;
  sheets: TemplateSheet[];
  projectTitle: string;
  paperSize: PaperSize;
  scaleCm: number;
  detailLevel: DetailLevel;
  isExportingPdf: boolean;
  onPrint: () => void;
  onDownloadPdf: () => Promise<void>;
  onDownloadSvg: (sheet: TemplateSheet) => void;
  onDownloadObj: () => void;
}

export function ExportModal({
  isOpen,
  onClose,
  preset,
  sheets,
  projectTitle,
  paperSize,
  scaleCm,
  detailLevel,
  isExportingPdf,
  onPrint,
  onDownloadPdf,
  onDownloadSvg,
  onDownloadObj,
}: ExportModalProps) {
  const [recentAction, setRecentAction] = useState<string | null>(null);

  if (!isOpen) return null;

  const markDone = (msg: string) => {
    setRecentAction(msg);
    setTimeout(() => setRecentAction(null), 3000);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0F1A17]/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#DCE5DF] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#EEF3F0] px-5 py-4">
          <div>
            <h3 className="text-base font-bold text-[#111C18]">
              Export &amp; Print Templates
            </h3>
            <p className="text-xs text-slate-500">
              {projectTitle} · {sheets.length} {paperSize} sheets · {scaleCm} cm height
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#F2F6F4] hover:text-[#111C18]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-5">
          {/* Option 1: Print Directly */}
          <button
            type="button"
            onClick={() => {
              onClose();
              setTimeout(() => onPrint(), 120);
            }}
            className="flex w-full items-center justify-between rounded-xl border border-[#DCE5DF] bg-[#F8FAF9] p-3.5 text-left transition hover:border-emerald-400 hover:bg-emerald-50/40"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F1A17] text-white">
                <Printer className="h-5 w-5 text-emerald-300" />
              </div>
              <div>
                <div className="text-sm font-semibold text-[#111C18]">
                  Print Template Sheets
                </div>
                <div className="text-xs text-slate-500">
                  Opens clean {paperSize} print layout ({preset.paperWeightGsm} gsm cardstock)
                </div>
              </div>
            </div>
            <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#111C18] ring-1 ring-[#DCE5DF]">
              Print
            </span>
          </button>

          {/* Option 2: Multi-Page Vector PDF */}
          <button
            type="button"
            disabled={isExportingPdf}
            onClick={async () => {
              await onDownloadPdf();
              markDone("Vector multi-page PDF downloaded.");
            }}
            className="flex w-full items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 text-left transition hover:border-emerald-400 hover:bg-emerald-50 disabled:opacity-60"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-[#111C18]">
                  {isExportingPdf
                    ? "Generating Vector PDF..."
                    : "Download Printable PDF Pack"}
                </div>
                <div className="text-xs text-slate-500">
                  All {sheets.length} crisp vector sheets with fold legend &amp; crosshairs
                </div>
              </div>
            </div>
            <Download className="h-4 w-4 text-emerald-700" />
          </button>

          {/* Option 3: Individual SVG Cut Files */}
          <div className="rounded-xl border border-[#DCE5DF] p-3.5">
            <div className="mb-2.5 flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                <FileCode2 className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#111C18]">
                  Vector Cut Files (.SVG)
                </div>
                <div className="text-[11px] text-slate-500">
                  Compatible with Cricut, Silhouette, Inkscape &amp; Illustrator
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {sheets.map((sheet) => (
                <button
                  key={sheet.sheetNumber}
                  type="button"
                  onClick={() => {
                    onDownloadSvg(sheet);
                    markDone(`Downloaded Sheet ${sheet.sheetNumber} SVG.`);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE5DF] bg-white px-3 py-1.5 text-xs font-medium text-[#111C18] transition hover:border-emerald-400 hover:bg-emerald-50/50"
                >
                  <Download className="h-3.5 w-3.5 text-emerald-600" />
                  Sheet {sheet.sheetNumber}.svg
                </button>
              ))}
            </div>
          </div>

          {/* Option 4: 3D OBJ Mesh */}
          <button
            type="button"
            onClick={() => {
              onDownloadObj();
              markDone("3D Wavefront .OBJ mesh downloaded.");
            }}
            className="flex w-full items-center justify-between rounded-xl border border-[#DCE5DF] p-3.5 text-left transition hover:border-emerald-300 hover:bg-[#F8FAF9]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2F6F4] text-emerald-700 ring-1 ring-[#DCE5DF]">
                <Box className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-[#111C18]">
                  Export 3D Low-Poly Mesh (.OBJ)
                </div>
                <div className="text-xs text-slate-500">
                  {detailLevel.toUpperCase()} welded topology · Import into Blender or MeshLab
                </div>
              </div>
            </div>
            <Download className="h-4 w-4 text-slate-500" />
          </button>

          {recentAction && (
            <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {recentAction}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
