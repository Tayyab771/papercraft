import { GenerationStage, ModelArchetypeId, ModelPreset } from "@/types/papercraft";

export const GENERATION_STAGES: GenerationStage[] = [
  {
    id: "analyze",
    label: "Analyzing Silhouette & Palette",
    detail: "Detecting primary contours, foreground mask, and 4-channel cardstock palette",
    targetProgress: 26,
  },
  {
    id: "reconstruct",
    label: "Synthesizing Low-Poly Manifold",
    detail: "Decimating surface topology into watertight planar origami triangles",
    targetProgress: 56,
  },
  {
    id: "unfold",
    label: "Computing Seam Cuts & Unfold Tree",
    detail: "Solving minimum-distortion planar net layout with zero self-intersection",
    targetProgress: 84,
  },
  {
    id: "pack",
    label: "Packing Sheets & Glue Tabs",
    detail: "Generating beveled glue tabs, mountain/valley fold creases, and edge pair IDs",
    targetProgress: 100,
  },
];

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const FOX_THUMBNAIL = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
  <defs>
    <linearGradient id="bgFox" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFF7ED"/>
      <stop offset="100%" stop-color="#FFEDD5"/>
    </linearGradient>
  </defs>
  <rect width="320" height="240" fill="url(#bgFox)"/>
  <circle cx="245" cy="56" r="36" fill="#FDBA74" opacity="0.45"/>
  <!-- Tail -->
  <polygon points="56,162 110,126 125,168 72,188" fill="#C2410C"/>
  <polygon points="44,174 56,162 72,188" fill="#FEF3C7"/>
  <!-- Hind & Body -->
  <polygon points="108,128 182,110 198,158 122,168" fill="#EA580C"/>
  <polygon points="182,110 218,136 198,158" fill="#FB923C"/>
  <!-- Legs -->
  <polygon points="122,168 136,166 128,205 114,205" fill="#9A3412"/>
  <polygon points="182,158 198,158 192,205 178,205" fill="#7C2D12"/>
  <!-- Chest -->
  <polygon points="182,110 214,132 198,162 178,144" fill="#FEF3C7"/>
  <!-- Head & Ears -->
  <polygon points="188,74 205,40 216,78" fill="#C2410C"/>
  <polygon points="222,74 238,38 242,82" fill="#9A3412"/>
  <polygon points="186,82 224,72 248,98 208,118" fill="#EA580C"/>
  <polygon points="224,72 268,104 248,98" fill="#FB923C"/>
  <polygon points="208,118 248,98 268,104 236,120" fill="#FEF3C7"/>
  <polygon points="262,100 272,104 264,109" fill="#1E293B"/>
</svg>
`);

const STAG_THUMBNAIL = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
  <defs>
    <linearGradient id="bgStag" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F1F5F9"/>
      <stop offset="100%" stop-color="#E2E8F0"/>
    </linearGradient>
  </defs>
  <rect width="320" height="240" fill="url(#bgStag)"/>
  <!-- Wall Shield -->
  <polygon points="160,54 222,86 222,172 160,206 98,172 98,86" fill="#CBD5E1" stroke="#94A3B8" stroke-width="2"/>
  <!-- Antlers -->
  <polyline points="142,96 112,62 96,34" fill="none" stroke="#D97706" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline points="122,72 132,48" fill="none" stroke="#B45309" stroke-width="5" stroke-linecap="round"/>
  <polyline points="104,48 82,52" fill="none" stroke="#F59E0B" stroke-width="5" stroke-linecap="round"/>
  <polyline points="178,96 208,62 224,34" fill="none" stroke="#D97706" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline points="198,72 188,48" fill="none" stroke="#B45309" stroke-width="5" stroke-linecap="round"/>
  <polyline points="216,48 238,52" fill="none" stroke="#F59E0B" stroke-width="5" stroke-linecap="round"/>
  <!-- Ears -->
  <polygon points="134,108 102,94 124,122" fill="#475569"/>
  <polygon points="186,108 218,94 196,122" fill="#334155"/>
  <!-- Head & Muzzle -->
  <polygon points="160,88 188,112 174,158 160,174 146,158 132,112" fill="#334155"/>
  <polygon points="160,88 188,112 160,136" fill="#475569"/>
  <polygon points="146,158 160,136 174,158 160,186" fill="#1E293B"/>
  <polygon points="154,178 166,178 160,188" fill="#0F172A"/>
</svg>
`);

const OWL_THUMBNAIL = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
  <defs>
    <linearGradient id="bgOwl" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#EFF6FF"/>
      <stop offset="100%" stop-color="#DBEAFE"/>
    </linearGradient>
  </defs>
  <rect width="320" height="240" fill="url(#bgOwl)"/>
  <!-- Wings -->
  <polygon points="104,102 74,142 96,184 118,162" fill="#1D4ED8"/>
  <polygon points="216,102 246,142 224,184 202,162" fill="#1E40AF"/>
  <!-- Body -->
  <polygon points="120,96 200,96 210,162 160,196 110,162" fill="#2563EB"/>
  <polygon points="134,116 186,116 180,168 160,184 140,168" fill="#F1F5F9"/>
  <!-- Ear Tufts -->
  <polygon points="118,68 102,42 134,58" fill="#1E3A8A"/>
  <polygon points="202,68 218,42 186,58" fill="#1E3A8A"/>
  <!-- Head -->
  <polygon points="116,66 160,52 204,66 196,108 160,118 124,108" fill="#3B82F6"/>
  <!-- Eyes & Beak -->
  <polygon points="128,82 152,78 150,98 130,96" fill="#F8FAFC"/>
  <polygon points="168,78 192,82 190,96 170,98" fill="#F8FAFC"/>
  <circle cx="141" cy="88" r="5" fill="#0F172A"/>
  <circle cx="179" cy="88" r="5" fill="#0F172A"/>
  <polygon points="153,94 167,94 160,114" fill="#F59E0B"/>
</svg>
`);

export const MODEL_PRESETS: Record<ModelArchetypeId, ModelPreset> = {
  fox: {
    id: "fox",
    name: "Origami Woodland Fox",
    subtitle: "Faceted Standing Sculpture",
    category: "Wildlife · Origami",
    difficulty: "Beginner",
    baseEstMinutes: 45,
    paperWeightGsm: 200,
    thumbnailSvg: FOX_THUMBNAIL,
    defaultPalette: {
      primary: "#EA580C",
      secondary: "#FEF3C7",
      accent: "#1E293B",
      detail: "#FB923C",
    },
    statsByDetail: {
      low: { triangles: 64, vertices: 38, seamCuts: 18, glueTabs: 22 },
      medium: { triangles: 98, vertices: 56, seamCuts: 24, glueTabs: 28 },
      high: { triangles: 148, vertices: 82, seamCuts: 32, glueTabs: 36 },
    },
    parts: [
      {
        id: "A1",
        label: "Torso & Chest",
        sheetNumber: 1,
        geometryKind: "fox-torso",
        colorSlot: "primary",
        faceCount: 18,
        tabCount: 6,
        foldSummary: "12 Mountain · 4 Valley",
        foldedPos: [0, 0.94, 0],
        foldedRot: [0, 0, 0],
        explodeOffset: [0, 0.35, 0],
        unfoldedPos: [-1.55, 0.36, -0.85],
        unfoldedRot: [-Math.PI / 2, 0, 0.12],
      },
      {
        id: "A2",
        label: "Head Cranium",
        sheetNumber: 1,
        geometryKind: "fox-head",
        colorSlot: "primary",
        faceCount: 12,
        tabCount: 4,
        foldSummary: "8 Mountain · 2 Valley",
        foldedPos: [0, 1.52, 0.82],
        foldedRot: [0.16, 0, 0],
        explodeOffset: [0, 0.65, 0.45],
        unfoldedPos: [0, 0.34, -0.85],
        unfoldedRot: [-Math.PI / 2, 0, 0],
      },
      {
        id: "A3",
        label: "Snout & Nose",
        sheetNumber: 1,
        geometryKind: "fox-snout",
        colorSlot: "secondary",
        faceCount: 8,
        tabCount: 3,
        foldSummary: "5 Mountain · 1 Valley",
        foldedPos: [0, 1.4, 1.38],
        foldedRot: [0.22, 0, 0],
        explodeOffset: [0, 0.5, 0.95],
        unfoldedPos: [1.35, 0.22, -0.85],
        unfoldedRot: [-Math.PI / 2, 0, -0.25],
      },
      {
        id: "A4",
        label: "Left Ear",
        sheetNumber: 1,
        geometryKind: "fox-ear-l",
        colorSlot: "detail",
        faceCount: 6,
        tabCount: 2,
        foldSummary: "3 Mountain · 1 Valley",
        foldedPos: [-0.28, 2.02, 0.72],
        foldedRot: [0.05, 0, 0.22],
        explodeOffset: [-0.45, 0.95, 0.35],
        unfoldedPos: [-1.7, 0.18, 0.3],
        unfoldedRot: [-Math.PI / 2, 0, 0.4],
      },
      {
        id: "A5",
        label: "Right Ear",
        sheetNumber: 1,
        geometryKind: "fox-ear-r",
        colorSlot: "detail",
        faceCount: 6,
        tabCount: 2,
        foldSummary: "3 Mountain · 1 Valley",
        foldedPos: [0.28, 2.02, 0.72],
        foldedRot: [0.05, 0, -0.22],
        explodeOffset: [0.45, 0.95, 0.35],
        unfoldedPos: [-0.95, 0.18, 0.3],
        unfoldedRot: [-Math.PI / 2, 0, -0.4],
      },
      {
        id: "A6",
        label: "Bushy Tail",
        sheetNumber: 2,
        geometryKind: "fox-tail",
        colorSlot: "secondary",
        faceCount: 12,
        tabCount: 4,
        foldSummary: "9 Mountain · 2 Valley",
        foldedPos: [0, 1.12, -0.86],
        foldedRot: [-0.62, 0, 0],
        explodeOffset: [0, 0.5, -0.85],
        unfoldedPos: [0.1, 0.26, 0.35],
        unfoldedRot: [-Math.PI / 2, 0, 0.15],
      },
      {
        id: "A7",
        label: "Front Left Leg",
        sheetNumber: 2,
        geometryKind: "fox-leg-fl",
        colorSlot: "accent",
        faceCount: 8,
        tabCount: 3,
        foldSummary: "4 Mountain · 2 Valley",
        foldedPos: [-0.25, 0.39, 0.44],
        foldedRot: [0.04, 0, 0],
        explodeOffset: [-0.4, -0.05, 0.35],
        unfoldedPos: [1.1, 0.18, 0.3],
        unfoldedRot: [-Math.PI / 2, 0, 0.3],
      },
      {
        id: "A8",
        label: "Front Right Leg",
        sheetNumber: 2,
        geometryKind: "fox-leg-fr",
        colorSlot: "accent",
        faceCount: 8,
        tabCount: 3,
        foldSummary: "4 Mountain · 2 Valley",
        foldedPos: [0.25, 0.39, 0.44],
        foldedRot: [0.04, 0, 0],
        explodeOffset: [0.4, -0.05, 0.35],
        unfoldedPos: [1.75, 0.18, 0.3],
        unfoldedRot: [-Math.PI / 2, 0, -0.3],
      },
      {
        id: "A9",
        label: "Hind Left Leg",
        sheetNumber: 2,
        geometryKind: "fox-leg-hl",
        colorSlot: "accent",
        faceCount: 8,
        tabCount: 3,
        foldSummary: "4 Mountain · 2 Valley",
        foldedPos: [-0.27, 0.39, -0.44],
        foldedRot: [-0.08, 0, 0],
        explodeOffset: [-0.4, -0.05, -0.35],
        unfoldedPos: [-0.5, 0.18, 1.35],
        unfoldedRot: [-Math.PI / 2, 0, 0.2],
      },
      {
        id: "A10",
        label: "Hind Right Leg",
        sheetNumber: 2,
        geometryKind: "fox-leg-hr",
        colorSlot: "accent",
        faceCount: 8,
        tabCount: 3,
        foldSummary: "4 Mountain · 2 Valley",
        foldedPos: [0.27, 0.39, -0.44],
        foldedRot: [-0.08, 0, 0],
        explodeOffset: [0.4, -0.05, -0.35],
        unfoldedPos: [0.6, 0.18, 1.35],
        unfoldedRot: [-Math.PI / 2, 0, -0.2],
      },
    ],
    sheets: [
      {
        sheetNumber: 1,
        title: "Sheet 1 — Head, Snout, Ears & Chest",
        subtitle: "Upper body & facial facets · 200 gsm cardstock recommended",
        parts: [
          {
            partId: "A1",
            title: "A1 · Torso & Chest Net",
            centerX: 64,
            centerY: 98,
            foldInstructions: "Score interior ribs as Mountain folds; wrap into tapered prism.",
            polygons: [
              { points: "22,60 54,44 82,60 82,124 54,142 22,124", colorSlot: "primary", opacity: 0.9 },
              { points: "82,60 112,72 112,114 82,124", colorSlot: "secondary", opacity: 0.92 },
              { points: "22,60 54,44 38,32", colorSlot: "detail", opacity: 0.85 },
            ],
            lines: [
              { x1: 22, y1: 60, x2: 54, y2: 44, kind: "cut" },
              { x1: 54, y1: 44, x2: 82, y2: 60, kind: "cut" },
              { x1: 82, y1: 60, x2: 112, y2: 72, kind: "cut" },
              { x1: 112, y1: 72, x2: 112, y2: 114, kind: "cut" },
              { x1: 112, y1: 114, x2: 82, y2: 124, kind: "cut" },
              { x1: 82, y1: 124, x2: 54, y2: 142, kind: "cut" },
              { x1: 54, y1: 142, x2: 22, y2: 124, kind: "cut" },
              { x1: 22, y1: 124, x2: 22, y2: 60, kind: "cut" },
              { x1: 54, y1: 44, x2: 54, y2: 142, kind: "mountain" },
              { x1: 82, y1: 60, x2: 82, y2: 124, kind: "mountain" },
              { x1: 22, y1: 92, x2: 112, y2: 92, kind: "valley" },
              { x1: 22, y1: 60, x2: 82, y2: 124, kind: "mountain" },
            ],
            tabs: [
              { points: "22,64 14,72 14,112 22,120", edgeId: "#1", labelX: 18, labelY: 92 },
              { points: "56,43 66,35 78,45 81,58", edgeId: "#2", labelX: 69, labelY: 45 },
              { points: "84,126 76,138 62,144 56,142", edgeId: "#3", labelX: 70, labelY: 136 },
            ],
          },
          {
            partId: "A2",
            title: "A2 · Head Cranium",
            centerX: 158,
            centerY: 88,
            foldInstructions: "Fold cheek diamonds outward; join Edge #4 to Torso collar.",
            polygons: [
              { points: "132,48 162,36 190,54 196,94 164,122 130,96", colorSlot: "primary", opacity: 0.9 },
              { points: "130,96 164,122 142,134", colorSlot: "detail", opacity: 0.9 },
            ],
            lines: [
              { x1: 132, y1: 48, x2: 162, y2: 36, kind: "cut" },
              { x1: 162, y1: 36, x2: 190, y2: 54, kind: "cut" },
              { x1: 190, y1: 54, x2: 196, y2: 94, kind: "cut" },
              { x1: 196, y1: 94, x2: 164, y2: 122, kind: "cut" },
              { x1: 164, y1: 122, x2: 142, y2: 134, kind: "cut" },
              { x1: 142, y1: 134, x2: 130, y2: 96, kind: "cut" },
              { x1: 130, y1: 96, x2: 132, y2: 48, kind: "cut" },
              { x1: 162, y1: 36, x2: 164, y2: 122, kind: "mountain" },
              { x1: 132, y1: 48, x2: 196, y2: 94, kind: "mountain" },
              { x1: 130, y1: 96, x2: 190, y2: 54, kind: "valley" },
            ],
            tabs: [
              { points: "164,35 178,32 188,42 189,52", edgeId: "#4", labelX: 178, labelY: 42 },
              { points: "197,60 203,70 202,86 196,92", edgeId: "#5", labelX: 199, labelY: 76 },
            ],
          },
          {
            partId: "A3",
            title: "A3 · Snout & Nose",
            centerX: 62,
            centerY: 215,
            foldInstructions: "Cream muzzle pyramid; fold dark nose tip inward at apex.",
            polygons: [
              { points: "26,184 64,168 102,188 86,242 40,242", colorSlot: "secondary", opacity: 0.95 },
              { points: "52,242 74,242 63,258", colorSlot: "accent", opacity: 0.95 },
            ],
            lines: [
              { x1: 26, y1: 184, x2: 64, y2: 168, kind: "cut" },
              { x1: 64, y1: 168, x2: 102, y2: 188, kind: "cut" },
              { x1: 102, y1: 188, x2: 86, y2: 242, kind: "cut" },
              { x1: 86, y1: 242, x2: 63, y2: 258, kind: "cut" },
              { x1: 63, y1: 258, x2: 40, y2: 242, kind: "cut" },
              { x1: 40, y1: 242, x2: 26, y2: 184, kind: "cut" },
              { x1: 64, y1: 168, x2: 63, y2: 242, kind: "mountain" },
              { x1: 26, y1: 184, x2: 86, y2: 242, kind: "mountain" },
              { x1: 40, y1: 242, x2: 86, y2: 242, kind: "valley" },
            ],
            tabs: [
              { points: "26,188 18,198 28,234 38,240", edgeId: "#6", labelX: 25, labelY: 214 },
              { points: "102,192 108,204 96,236 88,240", edgeId: "#7", labelX: 99, labelY: 215 },
            ],
          },
          {
            partId: "A4",
            title: "A4 · Left Ear",
            centerX: 132,
            centerY: 208,
            foldInstructions: "Triangular ear cone; glue base tabs #8 onto Head crown.",
            polygons: [
              { points: "112,236 132,164 152,236", colorSlot: "detail", opacity: 0.92 },
              { points: "132,164 152,236 162,214", colorSlot: "accent", opacity: 0.85 },
            ],
            lines: [
              { x1: 112, y1: 236, x2: 132, y2: 164, kind: "cut" },
              { x1: 132, y1: 164, x2: 162, y2: 214, kind: "cut" },
              { x1: 162, y1: 214, x2: 152, y2: 236, kind: "cut" },
              { x1: 152, y1: 236, x2: 112, y2: 236, kind: "cut" },
              { x1: 132, y1: 164, x2: 152, y2: 236, kind: "mountain" },
              { x1: 132, y1: 164, x2: 132, y2: 236, kind: "valley" },
            ],
            tabs: [
              { points: "115,236 119,246 146,246 150,236", edgeId: "#8", labelX: 132, labelY: 242 },
            ],
          },
          {
            partId: "A5",
            title: "A5 · Right Ear",
            centerX: 185,
            centerY: 208,
            foldInstructions: "Mirror of Left Ear; attach to right cranium ridge.",
            polygons: [
              { points: "170,236 185,164 200,236", colorSlot: "detail", opacity: 0.92 },
            ],
            lines: [
              { x1: 170, y1: 236, x2: 185, y2: 164, kind: "cut" },
              { x1: 185, y1: 164, x2: 200, y2: 236, kind: "cut" },
              { x1: 200, y1: 236, x2: 170, y2: 236, kind: "cut" },
              { x1: 185, y1: 164, x2: 185, y2: 236, kind: "mountain" },
            ],
            tabs: [
              { points: "172,236 175,246 195,246 198,236", edgeId: "#9", labelX: 185, labelY: 242 },
            ],
          },
        ],
      },
      {
        sheetNumber: 2,
        title: "Sheet 2 — Bushy Tail & Four Legs",
        subtitle: "Lower silhouette & articulated tail · 200 gsm cardstock recommended",
        parts: [
          {
            partId: "A6",
            title: "A6 · Bushy Tail Net",
            centerX: 74,
            centerY: 108,
            foldInstructions: "Roll long diamond facets along mountain creases; tip #10 is cream.",
            polygons: [
              { points: "22,96 66,44 114,52 128,116 82,164 36,154", colorSlot: "primary", opacity: 0.9 },
              { points: "66,44 114,52 94,24", colorSlot: "secondary", opacity: 0.95 },
            ],
            lines: [
              { x1: 22, y1: 96, x2: 66, y2: 44, kind: "cut" },
              { x1: 66, y1: 44, x2: 94, y2: 24, kind: "cut" },
              { x1: 94, y1: 24, x2: 114, y2: 52, kind: "cut" },
              { x1: 114, y1: 52, x2: 128, y2: 116, kind: "cut" },
              { x1: 128, y1: 116, x2: 82, y2: 164, kind: "cut" },
              { x1: 82, y1: 164, x2: 36, y2: 154, kind: "cut" },
              { x1: 36, y1: 154, x2: 22, y2: 96, kind: "cut" },
              { x1: 66, y1: 44, x2: 114, y2: 52, kind: "valley" },
              { x1: 66, y1: 44, x2: 82, y2: 164, kind: "mountain" },
              { x1: 22, y1: 96, x2: 128, y2: 116, kind: "mountain" },
            ],
            tabs: [
              { points: "126,118 134,126 94,164 84,162", edgeId: "#10", labelX: 111, labelY: 145 },
              { points: "22,102 15,112 24,148 34,152", edgeId: "#11", labelX: 22, labelY: 128 },
            ],
          },
          {
            partId: "A7",
            title: "A7 · Front Left Leg",
            centerX: 165,
            centerY: 96,
            foldInstructions: "Fold 4-sided leg wedge; dark sock tip aligns at base.",
            polygons: [
              { points: "144,48 186,48 180,142 150,142", colorSlot: "accent", opacity: 0.9 },
            ],
            lines: [
              { x1: 144, y1: 48, x2: 186, y2: 48, kind: "cut" },
              { x1: 186, y1: 48, x2: 180, y2: 142, kind: "cut" },
              { x1: 180, y1: 142, x2: 150, y2: 142, kind: "cut" },
              { x1: 150, y1: 142, x2: 144, y2: 48, kind: "cut" },
              { x1: 158, y1: 48, x2: 160, y2: 142, kind: "mountain" },
              { x1: 172, y1: 48, x2: 170, y2: 142, kind: "mountain" },
            ],
            tabs: [
              { points: "148,48 152,38 178,38 182,48", edgeId: "#12", labelX: 165, labelY: 42 },
            ],
          },
          {
            partId: "A8",
            title: "A8 · Front Right Leg",
            centerX: 62,
            centerY: 220,
            foldInstructions: "Mirror of A7; glue flange #13 inside front chest pocket.",
            polygons: [
              { points: "40,180 84,180 78,258 46,258", colorSlot: "accent", opacity: 0.9 },
            ],
            lines: [
              { x1: 40, y1: 180, x2: 84, y2: 180, kind: "cut" },
              { x1: 84, y1: 180, x2: 78, y2: 258, kind: "cut" },
              { x1: 78, y1: 258, x2: 46, y2: 258, kind: "cut" },
              { x1: 46, y1: 258, x2: 40, y2: 180, kind: "cut" },
              { x1: 55, y1: 180, x2: 57, y2: 258, kind: "mountain" },
              { x1: 69, y1: 180, x2: 67, y2: 258, kind: "mountain" },
            ],
            tabs: [
              { points: "44,180 48,170 76,170 80,180", edgeId: "#13", labelX: 62, labelY: 174 },
            ],
          },
          {
            partId: "A9",
            title: "A9 · Hind Left Leg",
            centerX: 122,
            centerY: 220,
            foldInstructions: "Angled haunch wedge; attach along rear underside.",
            polygons: [
              { points: "100,180 144,180 138,258 106,258", colorSlot: "primary", opacity: 0.88 },
            ],
            lines: [
              { x1: 100, y1: 180, x2: 144, y2: 180, kind: "cut" },
              { x1: 144, y1: 180, x2: 138, y2: 258, kind: "cut" },
              { x1: 138, y1: 258, x2: 106, y2: 258, kind: "cut" },
              { x1: 106, y1: 258, x2: 100, y2: 180, kind: "cut" },
              { x1: 115, y1: 180, x2: 117, y2: 258, kind: "mountain" },
              { x1: 129, y1: 180, x2: 127, y2: 258, kind: "mountain" },
            ],
            tabs: [
              { points: "104,180 108,170 136,170 140,180", edgeId: "#14", labelX: 122, labelY: 174 },
            ],
          },
          {
            partId: "A10",
            title: "A10 · Hind Right Leg",
            centerX: 176,
            centerY: 220,
            foldInstructions: "Final hind leg; verify standing balance on flat table.",
            polygons: [
              { points: "156,180 198,180 192,258 162,258", colorSlot: "primary", opacity: 0.88 },
            ],
            lines: [
              { x1: 156, y1: 180, x2: 198, y2: 180, kind: "cut" },
              { x1: 198, y1: 180, x2: 192, y2: 258, kind: "cut" },
              { x1: 192, y1: 258, x2: 162, y2: 258, kind: "cut" },
              { x1: 162, y1: 258, x2: 156, y2: 180, kind: "cut" },
              { x1: 170, y1: 180, x2: 172, y2: 258, kind: "mountain" },
              { x1: 184, y1: 180, x2: 182, y2: 258, kind: "mountain" },
            ],
            tabs: [
              { points: "160,180 164,170 190,170 194,180", edgeId: "#15", labelX: 177, labelY: 174 },
            ],
          },
        ],
      },
    ],
  },

  stag: {
    id: "stag",
    name: "Alpine Stag Trophy",
    subtitle: "Geometric Wall-Mount Bust",
    category: "Decor · Wall Bust",
    difficulty: "Intermediate",
    baseEstMinutes: 75,
    paperWeightGsm: 220,
    thumbnailSvg: STAG_THUMBNAIL,
    defaultPalette: {
      primary: "#334155",
      secondary: "#CBD5E1",
      accent: "#0F172A",
      detail: "#D97706",
    },
    statsByDetail: {
      low: { triangles: 84, vertices: 49, seamCuts: 22, glueTabs: 26 },
      medium: { triangles: 124, vertices: 70, seamCuts: 30, glueTabs: 34 },
      high: { triangles: 186, vertices: 102, seamCuts: 40, glueTabs: 46 },
    },
    parts: [
      {
        id: "B1",
        label: "Shield Plaque & Neck",
        sheetNumber: 1,
        geometryKind: "stag-plaque",
        colorSlot: "secondary",
        faceCount: 22,
        tabCount: 6,
        foldSummary: "14 Mountain · 4 Valley",
        foldedPos: [0, 1.05, -0.35],
        foldedRot: [0, 0, 0],
        explodeOffset: [0, 0, -0.65],
        unfoldedPos: [-1.4, 0.3, -0.7],
        unfoldedRot: [-Math.PI / 2, 0, 0],
      },
      {
        id: "B2",
        label: "Stag Cranium",
        sheetNumber: 1,
        geometryKind: "stag-head",
        colorSlot: "primary",
        faceCount: 16,
        tabCount: 5,
        foldSummary: "10 Mountain · 3 Valley",
        foldedPos: [0, 1.45, 0.34],
        foldedRot: [0.18, 0, 0],
        explodeOffset: [0, 0.45, 0.45],
        unfoldedPos: [0.25, 0.32, -0.75],
        unfoldedRot: [-Math.PI / 2, 0, 0.1],
      },
      {
        id: "B3",
        label: "Noble Muzzle",
        sheetNumber: 1,
        geometryKind: "stag-muzzle",
        colorSlot: "accent",
        faceCount: 12,
        tabCount: 4,
        foldSummary: "6 Mountain · 2 Valley",
        foldedPos: [0, 1.24, 0.94],
        foldedRot: [0.25, 0, 0],
        explodeOffset: [0, 0.25, 0.95],
        unfoldedPos: [1.5, 0.22, -0.7],
        unfoldedRot: [-Math.PI / 2, 0, -0.15],
      },
      {
        id: "B4",
        label: "Left Ear Leaf",
        sheetNumber: 1,
        geometryKind: "stag-ear-l",
        colorSlot: "primary",
        faceCount: 8,
        tabCount: 2,
        foldSummary: "4 Mountain · 1 Valley",
        foldedPos: [-0.52, 1.62, 0.16],
        foldedRot: [0, 0.25, 0],
        explodeOffset: [-0.65, 0.35, 0.15],
        unfoldedPos: [-1.45, 0.16, 0.85],
        unfoldedRot: [-Math.PI / 2, 0, 0.35],
      },
      {
        id: "B5",
        label: "Right Ear Leaf",
        sheetNumber: 1,
        geometryKind: "stag-ear-r",
        colorSlot: "primary",
        faceCount: 8,
        tabCount: 2,
        foldSummary: "4 Mountain · 1 Valley",
        foldedPos: [0.52, 1.62, 0.16],
        foldedRot: [0, -0.25, 0],
        explodeOffset: [0.65, 0.35, 0.15],
        unfoldedPos: [-0.55, 0.16, 0.85],
        unfoldedRot: [-Math.PI / 2, 0, -0.35],
      },
      {
        id: "B6",
        label: "Left Antler Crown",
        sheetNumber: 2,
        geometryKind: "stag-antler-l",
        colorSlot: "detail",
        faceCount: 28,
        tabCount: 6,
        foldSummary: "18 Mountain · 6 Valley",
        foldedPos: [0.22, 1.72, 0.18],
        foldedRot: [0, 0, 0],
        explodeOffset: [0.55, 0.85, 0.1],
        unfoldedPos: [0.55, 0.26, 0.75],
        unfoldedRot: [-Math.PI / 2, 0, 0.25],
      },
      {
        id: "B7",
        label: "Right Antler Crown",
        sheetNumber: 2,
        geometryKind: "stag-antler-r",
        colorSlot: "detail",
        faceCount: 28,
        tabCount: 6,
        foldSummary: "18 Mountain · 6 Valley",
        foldedPos: [-0.22, 1.72, 0.18],
        foldedRot: [0, 0, 0],
        explodeOffset: [-0.55, 0.85, 0.1],
        unfoldedPos: [1.55, 0.26, 0.75],
        unfoldedRot: [-Math.PI / 2, 0, -0.25],
      },
    ],
    sheets: [
      {
        sheetNumber: 1,
        title: "Sheet 1 — Shield Plaque, Head & Ears",
        subtitle: "Structural wall base & faceted head · 220 gsm cardstock",
        parts: [
          {
            partId: "B1",
            title: "B1 · Hexagonal Wall Shield",
            centerX: 68,
            centerY: 102,
            foldInstructions: "Reinforce mounting hole; fold collar bevels inward.",
            polygons: [
              { points: "68,36 112,62 112,138 68,164 24,138 24,62", colorSlot: "secondary", opacity: 0.92 },
              { points: "44,74 92,74 84,126 52,126", colorSlot: "primary", opacity: 0.25 },
            ],
            lines: [
              { x1: 68, y1: 36, x2: 112, y2: 62, kind: "cut" },
              { x1: 112, y1: 62, x2: 112, y2: 138, kind: "cut" },
              { x1: 112, y1: 138, x2: 68, y2: 164, kind: "cut" },
              { x1: 68, y1: 164, x2: 24, y2: 138, kind: "cut" },
              { x1: 24, y1: 138, x2: 24, y2: 62, kind: "cut" },
              { x1: 24, y1: 62, x2: 68, y2: 36, kind: "cut" },
              { x1: 44, y1: 74, x2: 92, y2: 74, kind: "valley" },
              { x1: 92, y1: 74, x2: 84, y2: 126, kind: "valley" },
              { x1: 84, y1: 126, x2: 52, y2: 126, kind: "valley" },
              { x1: 52, y1: 126, x2: 44, y2: 74, kind: "valley" },
            ],
            tabs: [
              { points: "26,60 18,52 62,28 66,36", edgeId: "#1", labelX: 42, labelY: 44 },
              { points: "112,66 120,72 120,128 112,134", edgeId: "#2", labelX: 116, labelY: 100 },
            ],
          },
          {
            partId: "B2",
            title: "B2 · Stag Cranium & Brow",
            centerX: 162,
            centerY: 96,
            foldInstructions: "Crisp central ridge is a Mountain fold; lock brow tabs #3.",
            polygons: [
              { points: "136,44 162,32 188,44 196,104 162,146 128,104", colorSlot: "primary", opacity: 0.9 },
            ],
            lines: [
              { x1: 136, y1: 44, x2: 162, y2: 32, kind: "cut" },
              { x1: 162, y1: 32, x2: 188, y2: 44, kind: "cut" },
              { x1: 188, y1: 44, x2: 196, y2: 104, kind: "cut" },
              { x1: 196, y1: 104, x2: 162, y2: 146, kind: "cut" },
              { x1: 162, y1: 146, x2: 128, y2: 104, kind: "cut" },
              { x1: 128, y1: 104, x2: 136, y2: 44, kind: "cut" },
              { x1: 162, y1: 32, x2: 162, y2: 146, kind: "mountain" },
              { x1: 128, y1: 104, x2: 196, y2: 104, kind: "valley" },
            ],
            tabs: [
              { points: "136,42 142,30 156,26 160,32", edgeId: "#3", labelX: 148, labelY: 34 },
              { points: "188,112 196,120 172,148 164,144", edgeId: "#4", labelX: 181, labelY: 132 },
            ],
          },
          {
            partId: "B3",
            title: "B3 · Noble Muzzle",
            centerX: 68,
            centerY: 222,
            foldInstructions: "Tapered snout; attach Edge #4 flush against brow base.",
            polygons: [
              { points: "32,184 104,184 88,256 48,256", colorSlot: "accent", opacity: 0.92 },
            ],
            lines: [
              { x1: 32, y1: 184, x2: 104, y2: 184, kind: "cut" },
              { x1: 104, y1: 184, x2: 88, y2: 256, kind: "cut" },
              { x1: 88, y1: 256, x2: 48, y2: 256, kind: "cut" },
              { x1: 48, y1: 256, x2: 32, y2: 184, kind: "cut" },
              { x1: 56, y1: 184, x2: 60, y2: 256, kind: "mountain" },
              { x1: 80, y1: 184, x2: 76, y2: 256, kind: "mountain" },
            ],
            tabs: [
              { points: "36,184 42,174 94,174 100,184", edgeId: "#5", labelX: 68, labelY: 178 },
            ],
          },
          {
            partId: "B4",
            title: "B4 · Left Ear Leaf",
            centerX: 144,
            centerY: 215,
            foldInstructions: "Pinch center valley crease to create hollow left leaf ear.",
            polygons: [
              { points: "124,216 146,176 158,248", colorSlot: "primary", opacity: 0.9 },
            ],
            lines: [
              { x1: 124, y1: 216, x2: 146, y2: 176, kind: "cut" },
              { x1: 146, y1: 176, x2: 158, y2: 248, kind: "cut" },
              { x1: 158, y1: 248, x2: 124, y2: 216, kind: "cut" },
              { x1: 146, y1: 176, x2: 142, y2: 232, kind: "valley" },
            ],
            tabs: [
              { points: "150,244 154,256 162,256 158,244", edgeId: "#6", labelX: 156, labelY: 251 },
            ],
          },
          {
            partId: "B5",
            title: "B5 · Right Ear Leaf",
            centerX: 184,
            centerY: 215,
            foldInstructions: "Pinch center valley crease; glue tab #7 onto right temple.",
            polygons: [
              { points: "168,248 180,176 202,216", colorSlot: "primary", opacity: 0.9 },
            ],
            lines: [
              { x1: 168, y1: 248, x2: 180, y2: 176, kind: "cut" },
              { x1: 180, y1: 176, x2: 202, y2: 216, kind: "cut" },
              { x1: 202, y1: 216, x2: 168, y2: 248, kind: "cut" },
              { x1: 180, y1: 176, x2: 184, y2: 232, kind: "valley" },
            ],
            tabs: [
              { points: "168,244 164,256 172,256 176,244", edgeId: "#7", labelX: 170, labelY: 251 },
            ],
          },
        ],
      },
      {
        sheetNumber: 2,
        title: "Sheet 2 — Dual Antler Crowns",
        subtitle: "Multi-tine branching amber geometry · 220 gsm cardstock",
        parts: [
          {
            partId: "B6",
            title: "B6 · Left Antler Beam & Tines",
            centerX: 60,
            centerY: 142,
            foldInstructions: "Assemble main beam first, then sleeve tines #8 and #9.",
            polygons: [
              { points: "26,252 46,164 20,104 42,46 66,94 86,52 98,112 72,172 68,252", colorSlot: "detail", opacity: 0.9 },
            ],
            lines: [
              { x1: 26, y1: 252, x2: 46, y2: 164, kind: "cut" },
              { x1: 46, y1: 164, x2: 20, y2: 104, kind: "cut" },
              { x1: 20, y1: 104, x2: 42, y2: 46, kind: "cut" },
              { x1: 42, y1: 46, x2: 66, y2: 94, kind: "cut" },
              { x1: 66, y1: 94, x2: 86, y2: 52, kind: "cut" },
              { x1: 86, y1: 52, x2: 98, y2: 112, kind: "cut" },
              { x1: 98, y1: 112, x2: 72, y2: 172, kind: "cut" },
              { x1: 72, y1: 172, x2: 68, y2: 252, kind: "cut" },
              { x1: 68, y1: 252, x2: 26, y2: 252, kind: "cut" },
              { x1: 42, y1: 46, x2: 48, y2: 252, kind: "mountain" },
              { x1: 46, y1: 164, x2: 72, y2: 172, kind: "valley" },
              { x1: 66, y1: 94, x2: 72, y2: 172, kind: "mountain" },
            ],
            tabs: [
              { points: "28,252 32,264 62,264 66,252", edgeId: "#8", labelX: 47, labelY: 259 },
              { points: "88,58 98,62 104,104 98,110", edgeId: "#9", labelX: 98, labelY: 84 },
            ],
          },
          {
            partId: "B7",
            title: "B7 · Right Antler Beam & Tines",
            centerX: 152,
            centerY: 142,
            foldInstructions: "Mirror of B6; glue base socket into right brow opening.",
            polygons: [
              { points: "120,252 124,172 108,112 120,52 140,94 164,46 186,104 160,164 180,252", colorSlot: "detail", opacity: 0.9 },
            ],
            lines: [
              { x1: 120, y1: 252, x2: 124, y2: 172, kind: "cut" },
              { x1: 124, y1: 172, x2: 108, y2: 112, kind: "cut" },
              { x1: 108, y1: 112, x2: 120, y2: 52, kind: "cut" },
              { x1: 120, y1: 52, x2: 140, y2: 94, kind: "cut" },
              { x1: 140, y1: 94, x2: 164, y2: 46, kind: "cut" },
              { x1: 164, y1: 46, x2: 186, y2: 104, kind: "cut" },
              { x1: 186, y1: 104, x2: 160, y2: 164, kind: "cut" },
              { x1: 160, y1: 164, x2: 180, y2: 252, kind: "cut" },
              { x1: 180, y1: 252, x2: 120, y2: 252, kind: "cut" },
              { x1: 164, y1: 46, x2: 158, y2: 252, kind: "mountain" },
              { x1: 124, y1: 172, x2: 160, y2: 164, kind: "valley" },
              { x1: 140, y1: 94, x2: 124, y2: 172, kind: "mountain" },
            ],
            tabs: [
              { points: "122,252 126,264 174,264 178,252", edgeId: "#10", labelX: 150, labelY: 259 },
              { points: "118,58 108,62 102,104 108,110", edgeId: "#11", labelX: 110, labelY: 84 },
            ],
          },
        ],
      },
    ],
  },

  owl: {
    id: "owl",
    name: "Crystal Robo-Owl",
    subtitle: "Mecha-Faceted Desktop Guardian",
    category: "Sci-Fi · Desktop",
    difficulty: "Intermediate",
    baseEstMinutes: 60,
    paperWeightGsm: 200,
    thumbnailSvg: OWL_THUMBNAIL,
    defaultPalette: {
      primary: "#2563EB",
      secondary: "#F1F5F9",
      accent: "#1E3A8A",
      detail: "#F59E0B",
    },
    statsByDetail: {
      low: { triangles: 72, vertices: 42, seamCuts: 19, glueTabs: 24 },
      medium: { triangles: 110, vertices: 62, seamCuts: 26, glueTabs: 30 },
      high: { triangles: 162, vertices: 90, seamCuts: 35, glueTabs: 40 },
    },
    parts: [
      {
        id: "C1",
        label: "Body & Chest Core",
        sheetNumber: 1,
        geometryKind: "owl-body",
        colorSlot: "primary",
        faceCount: 20,
        tabCount: 6,
        foldSummary: "12 Mountain · 4 Valley",
        foldedPos: [0, 0.92, 0],
        foldedRot: [0, 0, 0],
        explodeOffset: [0, 0.25, 0],
        unfoldedPos: [-1.45, 0.36, -0.75],
        unfoldedRot: [-Math.PI / 2, 0, 0],
      },
      {
        id: "C2",
        label: "Head & Beak Visor",
        sheetNumber: 1,
        geometryKind: "owl-head",
        colorSlot: "secondary",
        faceCount: 16,
        tabCount: 5,
        foldSummary: "10 Mountain · 3 Valley",
        foldedPos: [0, 1.72, 0.06],
        foldedRot: [0.06, 0, 0],
        explodeOffset: [0, 0.72, 0.15],
        unfoldedPos: [0.25, 0.34, -0.75],
        unfoldedRot: [-Math.PI / 2, 0, 0],
      },
      {
        id: "C3",
        label: "Left Horn Tuft",
        sheetNumber: 1,
        geometryKind: "owl-tuft-l",
        colorSlot: "detail",
        faceCount: 6,
        tabCount: 2,
        foldSummary: "3 Mountain · 1 Valley",
        foldedPos: [-0.36, 2.1, 0.04],
        foldedRot: [0, 0, 0.15],
        explodeOffset: [-0.45, 0.95, 0.1],
        unfoldedPos: [1.4, 0.18, -0.95],
        unfoldedRot: [-Math.PI / 2, 0, 0.3],
      },
      {
        id: "C4",
        label: "Right Horn Tuft",
        sheetNumber: 1,
        geometryKind: "owl-tuft-r",
        colorSlot: "detail",
        faceCount: 6,
        tabCount: 2,
        foldSummary: "3 Mountain · 1 Valley",
        foldedPos: [0.36, 2.1, 0.04],
        foldedRot: [0, 0, -0.15],
        explodeOffset: [0.45, 0.95, 0.1],
        unfoldedPos: [1.4, 0.18, -0.35],
        unfoldedRot: [-Math.PI / 2, 0, -0.3],
      },
      {
        id: "C5",
        label: "Left Blade Wing",
        sheetNumber: 2,
        geometryKind: "owl-wing-l",
        colorSlot: "accent",
        faceCount: 10,
        tabCount: 4,
        foldSummary: "6 Mountain · 2 Valley",
        foldedPos: [-0.6, 0.94, -0.04],
        foldedRot: [0, 0, 0.08],
        explodeOffset: [-0.85, 0.25, 0],
        unfoldedPos: [-1.2, 0.2, 0.85],
        unfoldedRot: [-Math.PI / 2, 0, 0.2],
      },
      {
        id: "C6",
        label: "Right Blade Wing",
        sheetNumber: 2,
        geometryKind: "owl-wing-r",
        colorSlot: "accent",
        faceCount: 10,
        tabCount: 4,
        foldSummary: "6 Mountain · 2 Valley",
        foldedPos: [0.6, 0.94, -0.04],
        foldedRot: [0, 0, -0.08],
        explodeOffset: [0.85, 0.25, 0],
        unfoldedPos: [0.15, 0.2, 0.85],
        unfoldedRot: [-Math.PI / 2, 0, -0.2],
      },
      {
        id: "C7",
        label: "Tail Fan Stabilizer",
        sheetNumber: 2,
        geometryKind: "owl-tail",
        colorSlot: "primary",
        faceCount: 8,
        tabCount: 3,
        foldSummary: "4 Mountain · 2 Valley",
        foldedPos: [0, 0.36, -0.58],
        foldedRot: [0.1, 0, 0],
        explodeOffset: [0, -0.1, -0.75],
        unfoldedPos: [1.35, 0.18, 0.85],
        unfoldedRot: [-Math.PI / 2, 0, 0],
      },
    ],
    sheets: [
      {
        sheetNumber: 1,
        title: "Sheet 1 — Octagonal Body, Head & Tufts",
        subtitle: "Core armor & amber horn crests · 200 gsm cardstock",
        parts: [
          {
            partId: "C1",
            title: "C1 · Octagonal Body Core",
            centerX: 64,
            centerY: 108,
            foldInstructions: "Form barrel ring first; inset pearl chest shield.",
            polygons: [
              { points: "30,54 98,54 114,108 98,164 30,164 14,108", colorSlot: "primary", opacity: 0.9 },
              { points: "44,76 84,76 80,144 48,144", colorSlot: "secondary", opacity: 0.95 },
            ],
            lines: [
              { x1: 30, y1: 54, x2: 98, y2: 54, kind: "cut" },
              { x1: 98, y1: 54, x2: 114, y2: 108, kind: "cut" },
              { x1: 114, y1: 108, x2: 98, y2: 164, kind: "cut" },
              { x1: 98, y1: 164, x2: 30, y2: 164, kind: "cut" },
              { x1: 30, y1: 164, x2: 14, y2: 108, kind: "cut" },
              { x1: 14, y1: 108, x2: 30, y2: 54, kind: "cut" },
              { x1: 44, y1: 76, x2: 84, y2: 76, kind: "mountain" },
              { x1: 84, y1: 76, x2: 80, y2: 144, kind: "mountain" },
              { x1: 80, y1: 144, x2: 48, y2: 144, kind: "mountain" },
              { x1: 48, y1: 144, x2: 44, y2: 76, kind: "mountain" },
            ],
            tabs: [
              { points: "34,54 40,42 88,42 94,54", edgeId: "#1", labelX: 64, labelY: 48 },
              { points: "34,164 40,174 88,174 94,164", edgeId: "#2", labelX: 64, labelY: 169 },
            ],
          },
          {
            partId: "C2",
            title: "C2 · Facial Disc & Beak",
            centerX: 162,
            centerY: 108,
            foldInstructions: "Valley-fold eye bezels; attach amber beak pyramid at center.",
            polygons: [
              { points: "132,62 162,48 192,62 198,122 162,150 126,122", colorSlot: "secondary", opacity: 0.94 },
              { points: "152,102 172,102 162,128", colorSlot: "detail", opacity: 0.95 },
            ],
            lines: [
              { x1: 132, y1: 62, x2: 162, y2: 48, kind: "cut" },
              { x1: 162, y1: 48, x2: 192, y2: 62, kind: "cut" },
              { x1: 192, y1: 62, x2: 198, y2: 122, kind: "cut" },
              { x1: 198, y1: 122, x2: 162, y2: 150, kind: "cut" },
              { x1: 162, y1: 150, x2: 126, y2: 122, kind: "cut" },
              { x1: 126, y1: 122, x2: 132, y2: 62, kind: "cut" },
              { x1: 132, y1: 62, x2: 162, y2: 102, kind: "valley" },
              { x1: 192, y1: 62, x2: 162, y2: 102, kind: "valley" },
              { x1: 152, y1: 102, x2: 172, y2: 102, kind: "mountain" },
            ],
            tabs: [
              { points: "132,126 142,148 158,154 160,148", edgeId: "#3", labelX: 147, labelY: 142 },
            ],
          },
          {
            partId: "C3",
            title: "C3 · Left Horn Tuft",
            centerX: 67,
            centerY: 226,
            foldInstructions: "Sharp angular crest; glue tab #4 onto upper-left corner of Head C2.",
            polygons: [
              { points: "44,248 64,186 92,248", colorSlot: "detail", opacity: 0.92 },
            ],
            lines: [
              { x1: 44, y1: 248, x2: 64, y2: 186, kind: "cut" },
              { x1: 64, y1: 186, x2: 92, y2: 248, kind: "cut" },
              { x1: 92, y1: 248, x2: 44, y2: 248, kind: "cut" },
              { x1: 64, y1: 186, x2: 68, y2: 248, kind: "mountain" },
            ],
            tabs: [
              { points: "48,248 52,258 84,258 88,248", edgeId: "#4", labelX: 68, labelY: 253 },
            ],
          },
          {
            partId: "C4",
            title: "C4 · Right Horn Tuft",
            centerX: 143,
            centerY: 226,
            foldInstructions: "Mirror crest; glue tab #5 onto upper-right corner of Head C2.",
            polygons: [
              { points: "118,248 146,186 166,248", colorSlot: "detail", opacity: 0.92 },
            ],
            lines: [
              { x1: 118, y1: 248, x2: 146, y2: 186, kind: "cut" },
              { x1: 146, y1: 186, x2: 166, y2: 248, kind: "cut" },
              { x1: 166, y1: 248, x2: 118, y2: 248, kind: "cut" },
              { x1: 146, y1: 186, x2: 142, y2: 248, kind: "mountain" },
            ],
            tabs: [
              { points: "122,248 126,258 158,258 162,248", edgeId: "#5", labelX: 142, labelY: 253 },
            ],
          },
        ],
      },
      {
        sheetNumber: 2,
        title: "Sheet 2 — Blade Wings & Tail Fan",
        subtitle: "Swept aerodynamic wing assemblies · 200 gsm cardstock",
        parts: [
          {
            partId: "C5",
            title: "C5 · Left Blade Wing",
            centerX: 62,
            centerY: 114,
            foldInstructions: "Mountain-fold central spine; tab #6 seats into left shoulder.",
            polygons: [
              { points: "24,92 64,42 96,102 74,186 38,168", colorSlot: "accent", opacity: 0.92 },
            ],
            lines: [
              { x1: 24, y1: 92, x2: 64, y2: 42, kind: "cut" },
              { x1: 64, y1: 42, x2: 96, y2: 102, kind: "cut" },
              { x1: 96, y1: 102, x2: 74, y2: 186, kind: "cut" },
              { x1: 74, y1: 186, x2: 38, y2: 168, kind: "cut" },
              { x1: 38, y1: 168, x2: 24, y2: 92, kind: "cut" },
              { x1: 64, y1: 42, x2: 58, y2: 178, kind: "mountain" },
              { x1: 24, y1: 92, x2: 96, y2: 102, kind: "valley" },
            ],
            tabs: [
              { points: "96,104 104,112 92,162 82,158", edgeId: "#6", labelX: 94, labelY: 134 },
            ],
          },
          {
            partId: "C6",
            title: "C6 · Right Blade Wing",
            centerX: 152,
            centerY: 114,
            foldInstructions: "Mirror of C5; align shoulder seam with right torso.",
            polygons: [
              { points: "118,102 150,42 190,92 176,168 140,186", colorSlot: "accent", opacity: 0.92 },
            ],
            lines: [
              { x1: 118, y1: 102, x2: 150, y2: 42, kind: "cut" },
              { x1: 150, y1: 42, x2: 190, y2: 92, kind: "cut" },
              { x1: 190, y1: 92, x2: 176, y2: 168, kind: "cut" },
              { x1: 176, y1: 168, x2: 140, y2: 186, kind: "cut" },
              { x1: 140, y1: 186, x2: 118, y2: 102, kind: "cut" },
              { x1: 150, y1: 42, x2: 156, y2: 178, kind: "mountain" },
              { x1: 118, y1: 102, x2: 190, y2: 92, kind: "valley" },
            ],
            tabs: [
              { points: "118,104 110,112 122,162 132,158", edgeId: "#7", labelX: 120, labelY: 134 },
            ],
          },
          {
            partId: "C7",
            title: "C7 · Tail Fan Stabilizer",
            centerX: 105,
            centerY: 228,
            foldInstructions: "Stabilizes standing posture at rear base.",
            polygons: [
              { points: "62,200 148,200 162,254 48,254", colorSlot: "primary", opacity: 0.9 },
            ],
            lines: [
              { x1: 62, y1: 200, x2: 148, y2: 200, kind: "cut" },
              { x1: 148, y1: 200, x2: 162, y2: 254, kind: "cut" },
              { x1: 162, y1: 254, x2: 48, y2: 254, kind: "cut" },
              { x1: 48, y1: 254, x2: 62, y2: 200, kind: "cut" },
              { x1: 105, y1: 200, x2: 105, y2: 254, kind: "mountain" },
              { x1: 82, y1: 200, x2: 74, y2: 254, kind: "valley" },
              { x1: 128, y1: 200, x2: 136, y2: 254, kind: "valley" },
            ],
            tabs: [
              { points: "66,200 72,190 138,190 144,200", edgeId: "#8", labelX: 105, labelY: 195 },
            ],
          },
        ],
      },
    ],
  },
};

export const PRESET_LIST: ModelPreset[] = [
  MODEL_PRESETS.fox,
  MODEL_PRESETS.stag,
  MODEL_PRESETS.owl,
];
