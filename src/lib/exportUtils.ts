import { jsPDF } from "jspdf";
import * as THREE from "three";
import { createPartGeometry } from "@/lib/papercraftGeometry";
import {
  ColorMode,
  DetailLevel,
  ModelPreset,
  PaletteColors,
  PaperSize,
  TemplateSheet,
} from "@/types/papercraft";

export interface SheetRenderOptions {
  paperSize: PaperSize;
  colorMode: ColorMode;
  palette: PaletteColors;
  projectTitle: string;
  scaleCm: number;
  showTabs: boolean;
  showFolds: boolean;
  showLabels: boolean;
}

export function getPaperDimensionsMm(paperSize: PaperSize): {
  width: number;
  height: number;
  label: string;
} {
  if (paperSize === "Letter") {
    return { width: 215.9, height: 279.4, label: "US Letter (8.5 × 11 in)" };
  }
  return { width: 210, height: 297, label: "A4 (210 × 297 mm)" };
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r || 16, g || 185, b || 129];
  }
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return [16, 185, 129];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function blendWithWhite(
  rgb: [number, number, number],
  opacity: number
): [number, number, number] {
  return [
    Math.round(255 * (1 - opacity) + rgb[0] * opacity),
    Math.round(255 * (1 - opacity) + rgb[1] * opacity),
    Math.round(255 * (1 - opacity) + rgb[2] * opacity),
  ];
}

function parsePoints(pointsStr: string): [number, number][] {
  return pointsStr
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [x, y] = pair.split(",").map(Number);
      return [x, y] as [number, number];
    })
    .filter(([x, y]) => !Number.isNaN(x) && !Number.isNaN(y));
}

/**
 * Generates a standalone valid SVG document string for a 2D papercraft sheet.
 */
export function buildSheetSvgString(
  sheet: TemplateSheet,
  totalSheets: number,
  options: SheetRenderOptions
): string {
  const { width, height } = getPaperDimensionsMm(options.paperSize);
  const scaleX = width / 210;
  const scaleY = height / 297;

  const partMarkup = sheet.parts
    .map((part) => {
      const polygons = part.polygons
        .map((poly) => {
          const fill =
            options.colorMode === "cardstock"
              ? "#FFFFFF"
              : options.colorMode === "blueprint"
              ? "#ECFDF5"
              : options.palette[poly.colorSlot];
          const opacity =
            options.colorMode === "palette" ? poly.opacity ?? 0.9 : 1;
          return `<polygon points="${poly.points}" fill="${fill}" fill-opacity="${opacity}" />`;
        })
        .join("\n      ");

      const tabs = options.showTabs
        ? part.tabs
            .map(
              (tab) => `
      <polygon points="${tab.points}" fill="#F8FAF9" stroke="#64748B" stroke-width="0.45" stroke-dasharray="1.5 1.2" />
      <text x="${tab.labelX}" y="${tab.labelY}" font-size="3.1" font-family="monospace" fill="#475569" text-anchor="middle" dominant-baseline="middle">${escapeXml(
                tab.edgeId
              )}</text>`
            )
            .join("\n")
        : "";

      const lines = part.lines
        .filter((l) => options.showFolds || l.kind === "cut")
        .map((line) => {
          if (line.kind === "cut") {
            return `<line x1="${line.x1}" y1="${line.y1}" x2="${line.x2}" y2="${line.y2}" stroke="#111C18" stroke-width="0.65" stroke-linecap="round" />`;
          }
          if (line.kind === "mountain") {
            return `<line x1="${line.x1}" y1="${line.y1}" x2="${line.x2}" y2="${line.y2}" stroke="#D97706" stroke-width="0.5" stroke-dasharray="2.8 1.6" />`;
          }
          return `<line x1="${line.x1}" y1="${line.y1}" x2="${line.x2}" y2="${line.y2}" stroke="#059669" stroke-width="0.5" stroke-dasharray="3.2 1.2 0.8 1.2" />`;
        })
        .join("\n      ");

      const label = options.showLabels
        ? `<g transform="translate(${part.centerX}, ${part.centerY})">
        <rect x="-8" y="-4" width="16" height="8" rx="2" fill="#FFFFFF" fill-opacity="0.94" stroke="#CBD5E1" stroke-width="0.4" />
        <text x="0" y="0.4" font-size="3.6" font-weight="700" font-family="sans-serif" fill="#111C18" text-anchor="middle" dominant-baseline="middle">${escapeXml(
          part.partId
        )}</text>
      </g>`
        : "";

      return `
    <g id="part-${escapeXml(part.partId)}">
      ${tabs}
      ${polygons}
      ${lines}
      ${label}
    </g>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}mm" height="${height}mm">
  <rect x="0" y="0" width="${width}" height="${height}" fill="#FFFFFF" />
  <rect x="6" y="6" width="${width - 12}" height="${height - 12}" fill="none" stroke="#CBD5E1" stroke-width="0.35" />

  <!-- Registration corner crosshairs -->
  <g stroke="#94A3B8" stroke-width="0.35">
    <line x1="6" y1="12" x2="12" y2="12" /><line x1="12" y1="6" x2="12" y2="12" />
    <line x1="${width - 12}" y1="12" x2="${width - 6}" y2="12" /><line x1="${width - 12}" y1="6" x2="${width - 12}" y2="12" />
    <line x1="6" y1="${height - 12}" x2="12" y2="${height - 12}" /><line x1="12" y1="${height - 12}" x2="12" y2="${height - 6}" />
    <line x1="${width - 12}" y1="${height - 12}" x2="${width - 6}" y2="${height - 12}" /><line x1="${width - 12}" y1="${height - 12}" x2="${width - 12}" y2="${height - 6}" />
  </g>

  <!-- Header Block -->
  <text x="12" y="14" font-size="4.4" font-weight="700" font-family="sans-serif" fill="#111C18">${escapeXml(
    options.projectTitle
  )} — ${escapeXml(sheet.title)}</text>
  <text x="12" y="19" font-size="2.9" font-family="monospace" fill="#64748B">PaperCraft AI Studio · ${
    options.paperSize
  } · Target Height ${options.scaleCm} cm · Sheet ${sheet.sheetNumber} of ${totalSheets}</text>

  <!-- Legend -->
  <g transform="translate(${width - 82}, 10.5)" font-size="2.6" font-family="sans-serif" fill="#475569">
    <line x1="0" y1="2" x2="8" y2="2" stroke="#111C18" stroke-width="0.7" />
    <text x="10" y="2.8">Cut</text>
    <line x1="20" y1="2" x2="28" y2="2" stroke="#D97706" stroke-width="0.6" stroke-dasharray="2.4 1.2" />
    <text x="30" y="2.8">Mountain</text>
    <line x1="47" y1="2" x2="55" y2="2" stroke="#059669" stroke-width="0.6" stroke-dasharray="2.6 1 0.7 1" />
    <text x="57" y="2.8">Valley</text>
  </g>

  <!-- Template Parts scaled to paper ratio -->
  <g transform="translate(0, 8) scale(${scaleX.toFixed(4)}, ${(scaleY * 0.94).toFixed(4)})">
    ${partMarkup}
  </g>

  <!-- Footer -->
  <text x="12" y="${height - 8.5}" font-size="2.6" font-family="monospace" fill="#64748B">Print at 100% scale (Actual Size). Score fold lines lightly before cutting perimeter.</text>
</svg>`;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function slugifyFilename(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "papercraft-template"
  );
}

/**
 * Downloads the active 2D template sheet as a valid standalone SVG cut file.
 */
export function downloadTemplateSVG(
  sheet: TemplateSheet,
  totalSheets: number,
  options: SheetRenderOptions
): void {
  const svgString = buildSheetSvgString(sheet, totalSheets, options);
  const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const slug = slugifyFilename(options.projectTitle);
  triggerDownload(blob, `${slug}-sheet-${sheet.sheetNumber}.svg`);
}

function drawVectorPolygon(
  pdf: jsPDF,
  pts: [number, number][],
  fillRgb: [number, number, number] | null,
  strokeRgb: [number, number, number] | null,
  lineWidth = 0.4
): void {
  if (pts.length < 3) return;
  const vectors: [number, number][] = [];
  for (let i = 1; i < pts.length; i++) {
    vectors.push([pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]);
  }
  pdf.setLineWidth(lineWidth);
  if (fillRgb) pdf.setFillColor(fillRgb[0], fillRgb[1], fillRgb[2]);
  if (strokeRgb) pdf.setDrawColor(strokeRgb[0], strokeRgb[1], strokeRgb[2]);

  const style = fillRgb && strokeRgb ? "FD" : fillRgb ? "F" : "S";
  pdf.lines(vectors, pts[0][0], pts[0][1], [1, 1], style, true);
}

/**
 * Generates and downloads a crisp native-vector multi-page printable PDF.
 */
export async function downloadTemplatePDF(
  sheets: TemplateSheet[],
  options: SheetRenderOptions
): Promise<void> {
  const { width, height } = getPaperDimensionsMm(options.paperSize);
  const scaleX = width / 210;
  const scaleY = (height / 297) * 0.94;
  const offsetY = 8;

  const mapPt = ([x, y]: [number, number]): [number, number] => [
    x * scaleX,
    offsetY + y * scaleY,
  ];

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: options.paperSize === "Letter" ? "letter" : "a4",
    compress: true,
  });

  for (let sIdx = 0; sIdx < sheets.length; sIdx++) {
    if (sIdx > 0) pdf.addPage();
    const sheet = sheets[sIdx];

    // Border & registration crosshairs
    pdf.setDrawColor(203, 213, 225);
    pdf.setLineWidth(0.35);
    pdf.rect(6, 6, width - 12, height - 12);

    pdf.setDrawColor(148, 163, 184);
    pdf.line(6, 12, 12, 12);
    pdf.line(12, 6, 12, 12);
    pdf.line(width - 12, 12, width - 6, 12);
    pdf.line(width - 12, 6, width - 12, 12);
    pdf.line(6, height - 12, 12, height - 12);
    pdf.line(12, height - 12, 12, height - 6);
    pdf.line(width - 12, height - 12, width - 6, height - 12);
    pdf.line(width - 12, height - 12, width - 12, height - 6);

    // Header block
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11.5);
    pdf.setTextColor(17, 28, 24);
    pdf.text(`${options.projectTitle} — ${sheet.title}`, 12, 14);

    pdf.setFont("courier", "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text(
      `PaperCraft AI Studio · ${options.paperSize} · Target Height ${options.scaleCm} cm · Sheet ${sheet.sheetNumber} of ${sheets.length}`,
      12,
      19
    );

    // Legend
    const legX = width - 82;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7);
    pdf.setTextColor(71, 85, 105);

    pdf.setLineDashPattern([], 0);
    pdf.setDrawColor(17, 28, 24);
    pdf.setLineWidth(0.65);
    pdf.line(legX, 12.5, legX + 8, 12.5);
    pdf.text("Cut", legX + 10, 13.3);

    pdf.setDrawColor(217, 119, 6);
    pdf.setLineWidth(0.5);
    pdf.setLineDashPattern([2.2, 1.2], 0);
    pdf.line(legX + 20, 12.5, legX + 28, 12.5);
    pdf.text("Mountain", legX + 30, 13.3);

    pdf.setDrawColor(5, 150, 105);
    pdf.setLineDashPattern([2.6, 1, 0.7, 1], 0);
    pdf.line(legX + 47, 12.5, legX + 55, 12.5);
    pdf.text("Valley", legX + 57, 13.3);

    // Parts
    for (const part of sheet.parts) {
      if (options.showTabs) {
        pdf.setLineDashPattern([1.5, 1.2], 0);
        for (const tab of part.tabs) {
          const pts = parsePoints(tab.points).map(mapPt);
          drawVectorPolygon(pdf, pts, [248, 250, 249], [100, 116, 139], 0.4);
          const [lx, ly] = mapPt([tab.labelX, tab.labelY]);
          pdf.setFont("courier", "normal");
          pdf.setFontSize(7.5);
          pdf.setTextColor(71, 85, 105);
          pdf.text(tab.edgeId, lx, ly + 0.8, { align: "center" });
        }
      }

      pdf.setLineDashPattern([], 0);
      for (const poly of part.polygons) {
        const pts = parsePoints(poly.points).map(mapPt);
        let fillRgb: [number, number, number] = [255, 255, 255];
        if (options.colorMode === "blueprint") {
          fillRgb = [236, 253, 245];
        } else if (options.colorMode === "palette") {
          fillRgb = blendWithWhite(
            hexToRgbTuple(options.palette[poly.colorSlot]),
            poly.opacity ?? 0.9
          );
        }
        drawVectorPolygon(pdf, pts, fillRgb, null);
      }

      for (const line of part.lines) {
        if (!options.showFolds && line.kind !== "cut") continue;
        const [x1, y1] = mapPt([line.x1, line.y1]);
        const [x2, y2] = mapPt([line.x2, line.y2]);
        if (line.kind === "cut") {
          pdf.setLineDashPattern([], 0);
          pdf.setDrawColor(17, 28, 24);
          pdf.setLineWidth(0.65);
        } else if (line.kind === "mountain") {
          pdf.setLineDashPattern([2.6, 1.5], 0);
          pdf.setDrawColor(217, 119, 6);
          pdf.setLineWidth(0.5);
        } else {
          pdf.setLineDashPattern([3.0, 1.1, 0.8, 1.1], 0);
          pdf.setDrawColor(5, 150, 105);
          pdf.setLineWidth(0.5);
        }
        pdf.line(x1, y1, x2, y2);
      }

      if (options.showLabels) {
        pdf.setLineDashPattern([], 0);
        const [cx, cy] = mapPt([part.centerX, part.centerY]);
        pdf.setFillColor(255, 255, 255);
        pdf.setDrawColor(203, 213, 225);
        pdf.setLineWidth(0.35);
        pdf.roundedRect(cx - 7.5, cy - 3.8, 15, 7.6, 1.8, 1.8, "FD");
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(8.5);
        pdf.setTextColor(17, 28, 24);
        pdf.text(part.partId, cx, cy + 1, { align: "center" });
      }
    }

    // Footer
    pdf.setLineDashPattern([], 0);
    pdf.setFont("courier", "normal");
    pdf.setFontSize(7);
    pdf.setTextColor(100, 116, 139);
    pdf.text(
      "Print at 100% scale (Actual Size). Score fold lines lightly before cutting perimeter.",
      12,
      height - 8.5
    );
  }

  const slug = slugifyFilename(options.projectTitle);
  pdf.save(`${slug}-${options.paperSize.toLowerCase()}-templates.pdf`);
}

/**
 * Exports the active 3D low-poly model as a vertex-welded Wavefront .OBJ file.
 */
export function downloadModelOBJ(
  preset: ModelPreset,
  detailLevel: DetailLevel,
  scaleCm: number,
  projectTitle: string
): void {
  const lines: string[] = [
    `# PaperCraft AI Export — ${projectTitle}`,
    `# Model: ${preset.name} (${detailLevel} detail, ${scaleCm} cm target height)`,
    "",
  ];

  let globalVertexOffset = 1;
  const scaleFactor = scaleCm / 22;

  for (const part of preset.parts) {
    const geom = createPartGeometry(part.geometryKind, detailLevel);
    const pos = geom.attributes.position;

    const matrix = new THREE.Matrix4();
    const euler = new THREE.Euler(...part.foldedRot);
    const quat = new THREE.Quaternion().setFromEuler(euler);
    const translation = new THREE.Vector3(...part.foldedPos).multiplyScalar(scaleFactor);
    const scale = new THREE.Vector3(scaleFactor, scaleFactor, scaleFactor);
    matrix.compose(translation, quat, scale);

    lines.push(`o ${part.id}_${slugifyFilename(part.label)}`);
    const v = new THREE.Vector3();
    const vertexMap = new Map<string, number>();
    const localIndices: number[] = [];
    let localCount = 0;

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(matrix);
      const key = `${v.x.toFixed(5)}_${v.y.toFixed(5)}_${v.z.toFixed(5)}`;
      let idx = vertexMap.get(key);
      if (idx === undefined) {
        idx = globalVertexOffset + localCount;
        vertexMap.set(key, idx);
        lines.push(`v ${v.x.toFixed(5)} ${v.y.toFixed(5)} ${v.z.toFixed(5)}`);
        localCount++;
      }
      localIndices.push(idx);
    }

    for (let i = 0; i < localIndices.length; i += 3) {
      lines.push(
        `f ${localIndices[i]} ${localIndices[i + 1]} ${localIndices[i + 2]}`
      );
    }

    globalVertexOffset += localCount;
    geom.dispose();
  }

  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  triggerDownload(blob, `${slugifyFilename(projectTitle)}-lowpoly.obj`);
}
