import { useMemo, useSyncExternalStore } from "react";
import { createPartGeometry } from "@/lib/papercraftGeometry";
import { DetailLevel, ModelPreset, TemplatePart2D, TemplateSheet } from "@/types/papercraft";

export interface LiveMeshStats {
  triangles: number;
  vertices: number;
  seamCuts: number;
  glueTabs: number;
}

const emptySubscribe = () => () => {};

function translateTemplatePart(
  part: TemplatePart2D,
  dx: number,
  dy: number
): TemplatePart2D {
  const shiftPoints = (pts: string) =>
    pts
      .trim()
      .split(/\s+/)
      .map((pair) => {
        const [x, y] = pair.split(",").map(Number);
        return `${+(x + dx).toFixed(1)},${+(y + dy).toFixed(1)}`;
      })
      .join(" ");

  return {
    ...part,
    centerX: part.centerX + dx,
    centerY: part.centerY + dy,
    polygons: part.polygons.map((p) => ({
      ...p,
      points: shiftPoints(p.points),
    })),
    lines: part.lines.map((l) => ({
      ...l,
      x1: l.x1 + dx,
      y1: l.y1 + dy,
      x2: l.x2 + dx,
      y2: l.y2 + dy,
    })),
    tabs: part.tabs.map((t) => ({
      ...t,
      points: shiftPoints(t.points),
      labelX: t.labelX + dx,
      labelY: t.labelY + dy,
    })),
  };
}

/**
 * Computes exact triangle & deduplicated vertex counts from the actual 3D BufferGeometries
 * so UI stats, 3D viewport, and exported .OBJ files match exactly.
 */
export function getLiveMeshStats(
  preset: ModelPreset,
  detailLevel: DetailLevel
): LiveMeshStats {
  let triangles = 0;
  let uniqueVertices = 0;

  for (const part of preset.parts) {
    const geom = createPartGeometry(part.geometryKind, detailLevel);
    const pos = geom.attributes.position;
    triangles += Math.floor(pos.count / 3);

    const seen = new Set<string>();
    for (let i = 0; i < pos.count; i++) {
      const key = `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
      seen.add(key);
    }
    uniqueVertices += seen.size;
    geom.dispose();
  }

  const presetBase = preset.statsByDetail[detailLevel];
  return {
    triangles,
    vertices: uniqueVertices,
    seamCuts: presetBase.seamCuts,
    glueTabs: presetBase.glueTabs,
  };
}

/**
 * Client-safe hook that resolves exact Three.js geometry stats on client render
 * without invoking THREE.BufferGeometry UUID Math.random() during Next.js SSR prerender.
 */
export function useLiveMeshStats(
  preset: ModelPreset,
  detailLevel: DetailLevel
): LiveMeshStats {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return useMemo(() => {
    if (!isClient) return preset.statsByDetail[detailLevel];
    return getLiveMeshStats(preset, detailLevel);
  }, [isClient, preset, detailLevel]);
}

/**
 * Returns the printable sheets packed for the chosen target height.
 * For large builds (> 28 cm), parts overflow onto a 3rd enlarged sheet with
 * non-overlapping coordinates so sidebar counts, 2D preview, PDF, SVG, and print views match.
 */
export function getSheetsForScale(
  preset: ModelPreset,
  scaleCm: number
): TemplateSheet[] {
  if (scaleCm <= 28) {
    return preset.sheets;
  }

  const sheet1 = preset.sheets[0];
  const sheet2 = preset.sheets[1];
  if (!sheet1 || !sheet2) return preset.sheets;

  const s1Main = sheet1.parts.slice(0, Math.max(1, sheet1.parts.length - 1));
  const s1Overflow = sheet1.parts.slice(-1).map((part) => {
    // Reposition overflow part into the clean upper-left quadrant of Sheet 3
    const dx = 62 - part.centerX;
    const dy = 86 - part.centerY;
    return translateTemplatePart(part, dx, dy);
  });

  const splitIdx = Math.max(1, Math.ceil(sheet2.parts.length / 2));
  const s2Main = sheet2.parts.slice(0, splitIdx);
  const s2Overflow = sheet2.parts.slice(splitIdx).map((part, idx) => {
    // Arrange Sheet 2 overflow parts cleanly side-by-side in the lower row of Sheet 3
    const targetX = s2Main.length === sheet2.parts.length ? 105 : 65 + idx * 75;
    const targetY = 205;
    return translateTemplatePart(
      part,
      targetX - part.centerX,
      targetY - part.centerY
    );
  });

  return [
    {
      ...sheet1,
      sheetNumber: 1,
      subtitle: `${sheet1.subtitle} · Enlarged (${scaleCm} cm)`,
      parts: s1Main,
    },
    {
      ...sheet2,
      sheetNumber: 2,
      subtitle: `${sheet2.subtitle} · Enlarged (${scaleCm} cm)`,
      parts: s2Main,
    },
    {
      sheetNumber: 3,
      title: `Sheet 3 — Large Pack (${scaleCm} cm)`,
      subtitle: `Additional parts packed for ${scaleCm} cm build · ${preset.paperWeightGsm} gsm`,
      parts: [...s1Overflow, ...s2Overflow],
    },
  ];
}
