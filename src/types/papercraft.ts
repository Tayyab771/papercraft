export type ModelArchetypeId = "fox" | "stag" | "owl";

export type DetailLevel = "low" | "medium" | "high";

export type PaperSize = "A4" | "Letter";

export type ColorMode = "palette" | "cardstock" | "blueprint";

export type WorkspaceViewMode = "3d" | "split" | "2d";

export type CameraPreset = "perspective" | "front" | "side" | "top";

export type WorkflowStep = "upload" | "mesh" | "template";

export interface PaletteColors {
  primary: string;
  secondary: string;
  accent: string;
  detail: string;
}

export interface UploadedImageInfo {
  name: string;
  url: string;
  width: number;
  height: number;
  sizeLabel: string;
  palette: PaletteColors;
  suggestedArchetype: ModelArchetypeId;
}

export type PartGeometryKind =
  | "fox-torso"
  | "fox-head"
  | "fox-snout"
  | "fox-ear-l"
  | "fox-ear-r"
  | "fox-tail"
  | "fox-leg-fl"
  | "fox-leg-fr"
  | "fox-leg-hl"
  | "fox-leg-hr"
  | "stag-plaque"
  | "stag-head"
  | "stag-muzzle"
  | "stag-ear-l"
  | "stag-ear-r"
  | "stag-antler-l"
  | "stag-antler-r"
  | "owl-body"
  | "owl-head"
  | "owl-tuft-l"
  | "owl-tuft-r"
  | "owl-wing-l"
  | "owl-wing-r"
  | "owl-tail";

export interface PapercraftPartSpec {
  id: string;
  label: string;
  sheetNumber: number;
  geometryKind: PartGeometryKind;
  colorSlot: keyof PaletteColors;
  faceCount: number;
  tabCount: number;
  foldSummary: string;
  foldedPos: [number, number, number];
  foldedRot: [number, number, number];
  explodeOffset: [number, number, number];
  unfoldedPos: [number, number, number];
  unfoldedRot: [number, number, number];
}

export interface TemplatePolygon {
  points: string; // SVG polygon points in mm-normalized sheet space (0..210, 0..297)
  colorSlot: keyof PaletteColors;
  opacity?: number;
}

export interface TemplateLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  kind: "cut" | "mountain" | "valley";
}

export interface TemplateGlueTab {
  points: string;
  edgeId: string;
  labelX: number;
  labelY: number;
}

export interface TemplatePart2D {
  partId: string;
  title: string;
  centerX: number;
  centerY: number;
  polygons: TemplatePolygon[];
  lines: TemplateLine[];
  tabs: TemplateGlueTab[];
  foldInstructions: string;
}

export interface TemplateSheet {
  sheetNumber: number;
  title: string;
  subtitle: string;
  parts: TemplatePart2D[];
}

export interface ModelPreset {
  id: ModelArchetypeId;
  name: string;
  subtitle: string;
  category: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  baseEstMinutes: number;
  paperWeightGsm: number;
  thumbnailSvg: string;
  defaultPalette: PaletteColors;
  statsByDetail: Record<
    DetailLevel,
    {
      triangles: number;
      vertices: number;
      seamCuts: number;
      glueTabs: number;
    }
  >;
  parts: PapercraftPartSpec[];
  sheets: TemplateSheet[];
}

export interface GenerationStage {
  id: string;
  label: string;
  detail: string;
  targetProgress: number;
}
