"use client";

import React from "react";
import { getPaperDimensionsMm } from "@/lib/exportUtils";
import {
  ColorMode,
  PaletteColors,
  PaperSize,
  TemplateSheet,
} from "@/types/papercraft";

interface PrintSheetLayoutProps {
  sheets: TemplateSheet[];
  projectTitle: string;
  paperSize: PaperSize;
  scaleCm: number;
  colorMode: ColorMode;
  palette: PaletteColors;
}

export function PrintSheetLayout({
  sheets,
  projectTitle,
  paperSize,
  scaleCm,
  colorMode,
  palette,
}: PrintSheetLayoutProps) {
  const { width, height } = getPaperDimensionsMm(paperSize);
  const scaleX = width / 210;
  const scaleY = height / 297;

  return (
    <div className="hidden print:block">
      {sheets.map((sheet) => (
        <div key={sheet.sheetNumber} className="print-page-break w-full bg-white">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="block h-auto w-full"
          >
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

            {/* Registration Corner Crosshairs */}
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

            {/* Header Block */}
            <text x="12" y="14" fontSize="4.4" fontWeight="700" fill="#111C18">
              {projectTitle} — {sheet.title}
            </text>
            <text
              x="12"
              y="19"
              fontSize="2.8"
              fontFamily="monospace"
              fill="#475569"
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

            <g
              transform={`translate(0, 8) scale(${scaleX.toFixed(
                4
              )}, ${(scaleY * 0.94).toFixed(4)})`}
            >
              {sheet.parts.map((part) => (
                <g key={part.partId}>
                  {part.tabs.map((tab, idx) => (
                    <g key={`${part.partId}-ptab-${idx}`}>
                      <polygon
                        points={tab.points}
                        fill="#F8FAF9"
                        stroke="#64748B"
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
                  {part.polygons.map((poly, idx) => {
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
                        key={`${part.partId}-ppoly-${idx}`}
                        points={poly.points}
                        fill={fill}
                        fillOpacity={opacity}
                      />
                    );
                  })}
                  {part.lines.map((line, idx) => {
                    if (line.kind === "cut") {
                      return (
                        <line
                          key={`${part.partId}-pline-${idx}`}
                          x1={line.x1}
                          y1={line.y1}
                          x2={line.x2}
                          y2={line.y2}
                          stroke="#111C18"
                          strokeWidth="0.65"
                        />
                      );
                    }
                    if (line.kind === "mountain") {
                      return (
                        <line
                          key={`${part.partId}-pline-${idx}`}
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
                        key={`${part.partId}-pline-${idx}`}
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
                  <g transform={`translate(${part.centerX}, ${part.centerY})`}>
                    <rect
                      x="-8"
                      y="-4"
                      width="16"
                      height="8"
                      rx="2"
                      fill="#FFFFFF"
                      stroke="#CBD5E1"
                      strokeWidth="0.4"
                    />
                    <text
                      x="0"
                      y="0.4"
                      fontSize="3.6"
                      fontWeight="700"
                      fill="#111C18"
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      {part.partId}
                    </text>
                  </g>
                </g>
              ))}
            </g>

            {/* Footer */}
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
  );
}
