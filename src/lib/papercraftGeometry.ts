import * as THREE from "three";
import { DetailLevel, PartGeometryKind } from "@/types/papercraft";

/**
 * Merges multiple flat-shaded BufferGeometries into one single BufferGeometry.
 */
function mergeGeometries(geoms: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const nonIndexed = geoms.map((g) => (g.index ? g.toNonIndexed() : g));
  let totalVertices = 0;
  for (const g of nonIndexed) {
    totalVertices += g.attributes.position.count;
  }

  const positions = new Float32Array(totalVertices * 3);
  let offset = 0;

  for (const g of nonIndexed) {
    const pos = g.attributes.position.array as Float32Array;
    positions.set(pos, offset);
    offset += pos.length;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  merged.computeVertexNormals();
  return merged;
}

/**
 * Builds a custom faceted polyhedron from an explicit list of 3D vertices and triangle indices.
 */
function buildPolyhedron(
  verts: [number, number, number][],
  faces: [number, number, number][]
): THREE.BufferGeometry {
  const positions = new Float32Array(faces.length * 9);
  for (let i = 0; i < faces.length; i++) {
    const [a, b, c] = faces[i];
    const va = verts[a];
    const vb = verts[b];
    const vc = verts[c];
    const base = i * 9;
    positions[base] = va[0];
    positions[base + 1] = va[1];
    positions[base + 2] = va[2];
    positions[base + 3] = vb[0];
    positions[base + 4] = vb[1];
    positions[base + 5] = vb[2];
    positions[base + 6] = vc[0];
    positions[base + 7] = vc[1];
    positions[base + 8] = vc[2];
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  return geom;
}

/**
 * Helper: Tapered prism between two cross-section rings along Z or Y.
 */
function createTaperedPrism(
  sides: number,
  rBottom: number,
  rTop: number,
  height: number,
  squashX = 1,
  squashZ = 1
): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(rTop, rBottom, height, sides, 1, false);
  geo.scale(squashX, 1, squashZ);
  const nonIdx = geo.toNonIndexed();
  geo.dispose();
  nonIdx.computeVertexNormals();
  return nonIdx;
}

/**
 * Helper: Faceted diamond / bipyramid spindle.
 */
function createSpindle(
  sides: number,
  radius: number,
  topHeight: number,
  bottomHeight: number,
  squashX = 1,
  squashZ = 1
): THREE.BufferGeometry {
  const verts: [number, number, number][] = [
    [0, topHeight, 0], // 0: top apex
    [0, -bottomHeight, 0], // 1: bottom apex
  ];
  for (let i = 0; i < sides; i++) {
    const angle = (i / sides) * Math.PI * 2;
    verts.push([
      Math.cos(angle) * radius * squashX,
      0,
      Math.sin(angle) * radius * squashZ,
    ]);
  }
  const faces: [number, number, number][] = [];
  for (let i = 0; i < sides; i++) {
    const curr = 2 + i;
    const next = 2 + ((i + 1) % sides);
    faces.push([0, next, curr]);
    faces.push([1, curr, next]);
  }
  return buildPolyhedron(verts, faces);
}

/**
 * Helper: Creates a stylized branching antler beam with 3 geometric tines.
 */
function createAntlerGeometry(mirrorX: 1 | -1, sides: number): THREE.BufferGeometry {
  const mainBeam = createTaperedPrism(sides, 0.08, 0.035, 0.95);
  mainBeam.rotateZ(mirrorX * -0.45);
  mainBeam.rotateX(-0.18);
  mainBeam.translate(mirrorX * 0.22, 0.42, -0.05);

  const upperBeam = createTaperedPrism(sides, 0.055, 0.02, 0.65);
  upperBeam.rotateZ(mirrorX * -0.1);
  upperBeam.rotateX(0.2);
  upperBeam.translate(mirrorX * 0.42, 0.92, -0.02);

  const browTine = createTaperedPrism(sides, 0.045, 0.015, 0.42);
  browTine.rotateX(0.95);
  browTine.rotateZ(mirrorX * -0.2);
  browTine.translate(mirrorX * 0.14, 0.26, 0.16);

  const midTine = createTaperedPrism(sides, 0.04, 0.015, 0.46);
  midTine.rotateX(0.55);
  midTine.rotateZ(mirrorX * -0.65);
  midTine.translate(mirrorX * 0.48, 0.68, 0.1);

  return mergeGeometries([mainBeam, upperBeam, browTine, midTine]);
}

/**
 * Returns a flat-shaded low-poly BufferGeometry for a given anatomical part & detail level.
 */
export function createPartGeometry(
  kind: PartGeometryKind,
  detail: DetailLevel
): THREE.BufferGeometry {
  const radial = detail === "low" ? 5 : detail === "medium" ? 6 : 8;

  switch (kind) {
    // ======================== ORIGAMI FOX ========================
    case "fox-torso": {
      const body = createTaperedPrism(radial, 0.34, 0.42, 1.32, 0.85, 0.95);
      body.rotateX(Math.PI / 2);
      const chest = createSpindle(radial, 0.38, 0.45, 0.32, 0.82, 0.78);
      chest.translate(0, 0.08, 0.46);
      return mergeGeometries([body, chest]);
    }
    case "fox-head": {
      const skull = createSpindle(radial, 0.48, 0.38, 0.34, 1.05, 0.92);
      return skull;
    }
    case "fox-snout": {
      const muzzle = createTaperedPrism(4, 0.24, 0.06, 0.62, 0.88, 0.72);
      muzzle.rotateX(Math.PI / 2);
      muzzle.rotateZ(Math.PI / 4);
      return muzzle;
    }
    case "fox-ear-l":
    case "fox-ear-r": {
      const ear = createTaperedPrism(3, 0.2, 0.02, 0.56, 0.95, 0.55);
      ear.rotateY(kind === "fox-ear-l" ? 0.25 : -0.25);
      return ear;
    }
    case "fox-tail": {
      const tail = createSpindle(radial, 0.28, 0.72, 0.55, 0.85, 0.85);
      tail.rotateX(Math.PI / 2);
      return tail;
    }
    case "fox-leg-fl":
    case "fox-leg-fr":
    case "fox-leg-hl":
    case "fox-leg-hr": {
      const leg = createTaperedPrism(4, 0.1, 0.14, 0.78, 0.9, 1.05);
      leg.rotateY(Math.PI / 4);
      return leg;
    }

    // ======================== ALPINE STAG ========================
    case "stag-plaque": {
      const shield = createTaperedPrism(6, 0.82, 0.72, 0.16, 0.88, 1.05);
      shield.rotateX(Math.PI / 2);
      const neck = createTaperedPrism(radial, 0.44, 0.32, 0.88, 0.78, 0.92);
      neck.rotateX(0.45);
      neck.translate(0, 0.18, 0.34);
      return mergeGeometries([shield, neck]);
    }
    case "stag-head": {
      const cranium = createSpindle(radial, 0.42, 0.36, 0.38, 0.86, 1.15);
      return cranium;
    }
    case "stag-muzzle": {
      const snout = createTaperedPrism(5, 0.26, 0.12, 0.68, 0.75, 0.85);
      snout.rotateX(Math.PI / 2 + 0.12);
      return snout;
    }
    case "stag-ear-l":
    case "stag-ear-r": {
      const leaf = createSpindle(4, 0.18, 0.38, 0.22, 1.15, 0.42);
      leaf.rotateZ(kind === "stag-ear-l" ? -1.15 : 1.15);
      return leaf;
    }
    case "stag-antler-l":
      return createAntlerGeometry(1, detail === "low" ? 4 : 5);
    case "stag-antler-r":
      return createAntlerGeometry(-1, detail === "low" ? 4 : 5);

    // ======================== CRYSTAL ROBO-OWL ========================
    case "owl-body": {
      const torso = createSpindle(radial + 2, 0.56, 0.72, 0.68, 0.96, 0.92);
      const chest = createTaperedPrism(6, 0.38, 0.32, 0.62, 0.95, 0.35);
      chest.translate(0, 0.04, 0.34);
      return mergeGeometries([torso, chest]);
    }
    case "owl-head": {
      const head = createSpindle(radial + 2, 0.48, 0.34, 0.28, 1.12, 0.92);
      const beak = createTaperedPrism(3, 0.14, 0.015, 0.28, 0.85, 0.85);
      beak.rotateX(Math.PI / 2 + 0.3);
      beak.translate(0, -0.05, 0.46);
      return mergeGeometries([head, beak]);
    }
    case "owl-tuft-l":
    case "owl-tuft-r": {
      const tuft = createTaperedPrism(3, 0.14, 0.02, 0.42, 1.0, 0.55);
      tuft.rotateZ(kind === "owl-tuft-l" ? 0.45 : -0.45);
      return tuft;
    }
    case "owl-wing-l":
    case "owl-wing-r": {
      const wing = createSpindle(4, 0.34, 0.64, 0.58, 0.35, 1.1);
      wing.rotateZ(kind === "owl-wing-l" ? 0.18 : -0.18);
      return wing;
    }
    case "owl-tail": {
      const tail = createTaperedPrism(4, 0.36, 0.18, 0.62, 1.25, 0.25);
      tail.rotateX(-0.55);
      return tail;
    }
  }
}
