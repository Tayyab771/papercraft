"use client";

import React, { useState } from "react";
import {
  Download,
  Eye,
  FileText,
  Printer,
  Scissors,
  Tag,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { getPaperDimensionsMm } from "@/lib/exportUtils";
import {
  ColorMode,
  ModelPreset,
  PaletteColors,
  PaperSize,
  TemplatePart2D,
  TemplateSheet,
} from "@/types/papercraft";

interface TemplatePreview2DProps {
  preset: ModelPreset;
  sheets: TemplateSheet[];
  projectTitle: string;
  paperSize: PaperSize;
  scaleCm: number;
  colorMode: ColorMode;
  palette: PaletteColors;
  activeSheetNumber: number;
  onChangeSheetNumber: (num: number) => void;
  selectedPartId: string | null;
  onSelectPart: (partId: string | null) => void;
  onDownloadSvg: (sheet: TemplateSheet) => void;
  onDownloadPdf: () => void;
  onPrint: () => void;
  isExportingPdf: boolean;
}

export function TemplatePreview2D({
  preset,
  sheets,
  projectTitle,
  paperSize,
  scaleCm,
  colorMode,
  palette,
  activeSheetNumber,
  onChangeSheetNumber,
  selectedPartId,
  onSelectPart,
  onDownloadSvg,
  onDownloadPdf,
  onPrint,
  isExportingPdf,
}: TemplatePreview2DProps) {
  const [zoom, setZoom] = useState(1);
  const [showTabs, setShowTabs] = useState(true);
  const [showFolds, setShowFolds] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showAllSheets, setShowAllSheets] = useState(false);
  const [hoveredPart, setHoveredPart] = useState<TemplatePart2D | null>(null);

  const { width, height } = getPaperDimensionsMm(paperSize);
  const scaleX = width / 210;
  const scaleY = height / 297;

  const safeSheetNumber = Math.min(activeSheetNumber, sheets.length);
  const sheetsToRender = showAllSheets
    ? sheets
    : sheets.filter((s) => s.sheetNumber === safeSheetNumber);

  const currentSheet =
    sheets.find((s) => s.sheetNumber === safeSheetNumber) || sheets[0];

  const inspectedPart =
    hoveredPart ||
    sheets
      .flatMap((s) => s.parts)
      .find((p) => p.partId === selectedPartId) ||
    null;

  return (
    <div className="flex h-full min-h-[420px] flex-col bg-cutting-mat">
      {/* 2D Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFE7E2] bg-white/95 px-3 py-2 backdrop-blur-xs">
        {/* Sheet Tabs */}
        <div className="flex items-center gap-1 rounded-lg bg-[#EEF3F0] p-1">
          {sheets.map((sheet) => {
            const active = !showAllSheets && safeSheetNumber === sheet.sheetNumber;
            return (
              <button
                key={sheet.sheetNumber}
                type="button"
                onClick={() => {
                  setShowAllSheets(false);
                  onChangeSheetNumber(sheet.sheetNumber);
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? "bg-white text-emerald-800 shadow-2xs"
                    : "text-slate-600 hover:text-[#111C18]"
                }`}
              >
                Sheet {sheet.sheetNumber}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setShowAllSheets(!showAllSheets)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
              showAllSheets
                ? "bg-white text-emerald-800 shadow-2xs"
                : "text-slate-600 hover:text-[#111C18]"
            }`}
          >
            All ({sheets.length})
          </button>
        </div>

        {/* Layer & Zoom Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center gap-1 rounded-lg border border-[#DCE5DF] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setShowTabs((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
                showTabs
                  ? "bg-emerald-50 text-emerald-800"
                  : "text-slate-500 hover:bg-[#F6F8F7]"
              }`}
            >
              <Scissors className="h-3 w-3" />
              Tabs
            </button>
            <button
              type="button"
              onClick={() => setShowFolds((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
                showFolds
                  ? "bg-emerald-50 text-emerald-800"
                  : "text-slate-500 hover:bg-[#F6F8F7]"
              }`}
            >
              <Eye className="h-3 w-3" />
              Folds
            </button>
            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
                showLabels
                  ? "bg-emerald-50 text-emerald-800"
                  : "text-slate-500 hover:bg-[#F6F8F7]"
              }`}
            >
              <Tag className="h-3 w-3" />
              IDs
            </button>
          </div>

          <div className="flex items-center gap-0.5 rounded-lg border border-[#DCE5DF] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
              title="Zoom out"
              className="rounded p-1 text-slate-600 hover:bg-[#F2F6F4]"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="px-1.5 font-mono text-[11px] font-medium text-[#111C18]"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.15).toFixed(2)))}
              title="Zoom in"
              className="rounded p-1 text-slate-600 hover:bg-[#F2F6F4]"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Direct Download / Print Shortcuts */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onDownloadSvg(currentSheet)}
              title="Download active sheet as SVG"
              className="inline-flex items-center gap-1 rounded-lg border border-[#DCE5DF] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#111C18] transition hover:bg-[#F6F8F7]"
            >
              <Download className="h-3 w-3 text-emerald-600" />
              SVG
            </button>
            <button
              type="button"
              disabled={isExportingPdf}
              onClick={onDownloadPdf}
              title="Download all sheets as multi-page PDF"
              className="inline-flex items-center gap-1 rounded-lg border border-[#DCE5DF] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#111C18] transition hover:bg-[#F6F8F7] disabled:opacity-60"
            >
              <FileText className="h-3 w-3 text-amber-600" />
              {isExportingPdf ? "PDF..." : "PDF"}
            </button>
            <button
              type="button"
              onClick={onPrint}
              title="Print template sheets"
              className="inline-flex items-center gap-1 rounded-lg bg-[#0F1A17] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-emerald-700"
            >
              <Printer className="h-3 w-3 text-emerald-300" />
              Print
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Sheet Canvas */}
      <div className="flex-1 overflow-auto p-4 sm:p-6">
        <div
          className={`mx-auto flex flex-col items-center gap-6 ${
            showAllSheets ? "lg:flex-row lg:flex-wrap lg:justify-center" : ""
          }`}
        >
          {sheetsToRender.map((sheet) => (
            <div
              key={sheet.sheetNumber}
              style={{
                width: `${Math.round(440 * zoom)}px`,
              }}
              className="shrink-0 overflow-hidden rounded-lg border border-[#CBD7D0] bg-white shadow-xl transition-[width] duration-150"
            >
              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="block h-auto w-full select-none"
              >
                {/* Paper Background */}
                <rect x="0" y="0" width={width} height={height} fill="#FFFFFF" />
                <rect
                  x="6"
                  y="6"
                  width={width - 12}
                  height={height - 12}
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="0.35"
                />

                {/* Registration Crosshairs */}
                <g stroke="#94A3B8" strokeWidth="0.35">
                  <line x1="6" y1="12" x2="12" y2="12" />
                  <line x1="12" y1="6" x2="12" y2="12" />
                  <line x1={width - 12} y1="12" x2={width - 6} y2="12" />
                  <line x1={width - 12} y1="6" x2={width - 12} y2="12" />
                  <line x1="6" y1={height - 12} x2="12" y2={height - 12} />
                  <line x1="12" y1={height - 12} x2="12" y2={height - 6} />
                  <line
                    x1={width - 12}
                    y1={height - 12}
                    x2={width - 6}
                    y2={height - 12}
                  />
                  <line
                    x1={width - 12}
                    y1={height - 12}
                    x2={width - 12}
                    y2={height - 6}
                  />
                </g>

                {/* Sheet Header */}
                <text
                  x="12"
                  y="14"
                  fontSize="4.4"
                  fontWeight="700"
                  fill="#111C18"
                >
                  {projectTitle} — {sheet.title}
                </text>
                <text
                  x="12"
                  y="19"
                  fontSize="2.8"
                  fontFamily="monospace"
                  fill="#64748B"
                >
                  PaperCraft AI · {paperSize} · Height {scaleCm} cm · Sheet{" "}
                  {sheet.sheetNumber}/{sheets.length}
                </text>

                {/* Legend */}
                <g
                  transform={`translate(${width - 82}, 10.5)`}
                  fontSize="2.6"
                  fill="#475569"
                >
                  <line
                    x1="0"
                    y1="2"
                    x2="8"
                    y2="2"
                    stroke="#111C18"
                    strokeWidth="0.7"
                  />
                  <text x="10" y="2.8">
                    Cut
                  </text>
                  <line
                    x1="20"
                    y1="2"
                    x2="28"
                    y2="2"
                    stroke="#D97706"
                    strokeWidth="0.6"
                    strokeDasharray="2.4 1.2"
                  />
                  <text x="30" y="2.8">
                    Mountain
                  </text>
                  <line
                    x1="47"
                    y1="2"
                    x2="55"
                    y2="2"
                    stroke="#059669"
                    strokeWidth="0.6"
                    strokeDasharray="2.6 1 0.7 1"
                  />
                  <text x="57" y="2.8">
                    Valley
                  </text>
                </g>

                {/* Parts */}
                <g
                  transform={`translate(0, 8) scale(${scaleX.toFixed(
                    4
                  )}, ${(scaleY * 0.94).toFixed(4)})`}
                >
                  {sheet.parts.map((part) => {
                    const isSelected = selectedPartId === part.partId;
                    return (
                      <g
                        key={part.partId}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredPart(part)}
                        onMouseLeave={() => setHoveredPart(null)}
                        onClick={() =>
                          onSelectPart(isSelected ? null : part.partId)
                        }
                      >
                        {showTabs &&
                          part.tabs.map((tab, tIdx) => (
                            <g key={`${part.partId}-tab-${tIdx}`}>
                              <polygon
                                points={tab.points}
                                fill={isSelected ? "#ECFDF5" : "#F8FAF9"}
                                stroke={isSelected ? "#059669" : "#64748B"}
                                strokeWidth="0.45"
                                strokeDasharray="1.5 1.2"
                              />
                              <text
                                x={tab.labelX}
                                y={tab.labelY}
                                fontSize="3.1"
                                fontFamily="monospace"
                                fill="#475569"
                                textAnchor="middle"
                                dominantBaseline="middle"
                              >
                                {tab.edgeId}
                              </text>
                            </g>
                          ))}

                        {part.polygons.map((poly, pIdx) => {
                          const fill =
                            colorMode === "cardstock"
                              ? "#FFFFFF"
                              : colorMode === "blueprint"
                              ? "#ECFDF5"
                              : palette[poly.colorSlot];
                          const opacity =
                            colorMode === "palette" ? poly.opacity ?? 0.9 : 1;
                          return (
                            <polygon
                              key={`${part.partId}-poly-${pIdx}`}
                              points={poly.points}
                              fill={fill}
                              fillOpacity={opacity}
                              stroke={isSelected ? "#059669" : "none"}
                              strokeWidth={isSelected ? "1.1" : "0"}
                            />
                          );
                        })}

                        {part.lines
                          .filter((l) => showFolds || l.kind === "cut")
                          .map((line, lIdx) => {
                            if (line.kind === "cut") {
                              return (
                                <line
                                  key={`${part.partId}-line-${lIdx}`}
                                  x1={line.x1}
                                  y1={line.y1}
                                  x2={line.x2}
                                  y2={line.y2}
                                  stroke={isSelected ? "#047857" : "#111C18"}
                                  strokeWidth={isSelected ? "0.85" : "0.65"}
                                  strokeLinecap="round"
                                />
                              );
                            }
                            if (line.kind === "mountain") {
                              return (
                                <line
                                  key={`${part.partId}-line-${lIdx}`}
                                  x1={line.x1}
                                  y1={line.y1}
                                  x2={line.x2}
                                  y2={line.y2}
                                  stroke="#D97706"
                                  strokeWidth="0.5"
                                  strokeDasharray="2.8 1.6"
                                />
                              );
                            }
                            return (
                              <line
                                key={`${part.partId}-line-${lIdx}`}
                                x1={line.x1}
                                y1={line.y1}
                                x2={line.x2}
                                y2={line.y2}
                                stroke="#059669"
                                strokeWidth="0.5"
                                strokeDasharray="3.2 1.2 0.8 1.2"
                              />
                            );
                          })}

                        {showLabels && (
                          <g
                            transform={`translate(${part.centerX}, ${part.centerY})`}
                          >
                            <rect
                              x="-8"
                              y="-4"
                              width="16"
                              height="8"
                              rx="2"
                              fill={isSelected ? "#059669" : "#FFFFFF"}
                              fillOpacity="0.95"
                              stroke={isSelected ? "#059669" : "#CBD5E1"}
                              strokeWidth="0.45"
                            />
                            <text
                              x="0"
                              y="0.4"
                              fontSize="3.6"
                              fontWeight="700"
                              fill={isSelected ? "#FFFFFF" : "#111C18"}
                              textAnchor="middle"
                              dominantBaseline="middle"
                            >
                              {part.partId}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })}
                </g>

                {/* Sheet Footer */}
                <text
                  x="12"
                  y={height - 8.5}
                  fontSize="2.6"
                  fontFamily="monospace"
                  fill="#64748B"
                >
                  Print at 100% scale (Actual Size). Score fold lines lightly before cutting.
                </text>
              </svg>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Part Instruction Status Bar */}
      <div className="flex items-center justify-between gap-3 border-t border-[#DFE7E2] bg-white px-4 py-2 text-xs">
        {inspectedPart ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono font-bold text-emerald-800">
              {inspectedPart.title}
            </span>
            <span className="text-slate-600">{inspectedPart.foldInstructions}</span>
          </div>
        ) : (
          <span className="text-slate-500">
            Click or hover any template piece to inspect fold instructions &amp; highlight it in 3D.
          </span>
        )}
        <span className="hidden shrink-0 font-mono text-[11px] text-slate-400 sm:inline">
          {paperSize} · {preset.paperWeightGsm} gsm
        </span>
      </div>
    </div>
  );
}
