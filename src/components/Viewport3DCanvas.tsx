"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { createPartGeometry } from "@/lib/papercraftGeometry";
import {
  CameraPreset,
  ColorMode,
  DetailLevel,
  ModelArchetypeId,
  ModelPreset,
  PaletteColors,
  PapercraftPartSpec,
} from "@/types/papercraft";

interface PartBadgeSpriteProps {
  label: string;
  isSelected: boolean;
}

function PartBadgeSprite({ label, isSelected }: PartBadgeSpriteProps) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, 128, 64);
      const r = 20;
      const x = 18;
      const y = 12;
      const w = 92;
      const h = 40;

      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();

      ctx.fillStyle = isSelected ? "#059669" : "rgba(255,255,255,0.94)";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = isSelected ? "#A7F3D0" : "#B8C7BE";
      ctx.stroke();

      ctx.fillStyle = isSelected ? "#FFFFFF" : "#111C18";
      ctx.font = "700 22px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 64, 33);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, [label, isSelected]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <sprite position={[0, 0.3, 0]} scale={[0.31, 0.155, 1]}>
      <spriteMaterial
        map={texture}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </sprite>
  );
}

interface PartMeshProps {
  part: PapercraftPartSpec;
  detailLevel: DetailLevel;
  palette: PaletteColors;
  colorMode: ColorMode;
  unfoldProgress: number;
  showWireframe: boolean;
  showLabels: boolean;
  isSelected: boolean;
  onSelect: (partId: string) => void;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function PartMesh({
  part,
  detailLevel,
  palette,
  colorMode,
  unfoldProgress,
  showWireframe,
  showLabels,
  isSelected,
  onSelect,
}: PartMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const currentProgress = useRef(unfoldProgress);

  const { geometry, edgesGeometry } = useMemo(() => {
    const geom = createPartGeometry(part.geometryKind, detailLevel);
    const edges = new THREE.EdgesGeometry(geom, 14);
    return { geometry: geom, edgesGeometry: edges };
  }, [part.geometryKind, detailLevel]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      edgesGeometry.dispose();
    };
  }, [geometry, edgesGeometry]);

  const foldedVec = useMemo(() => new THREE.Vector3(...part.foldedPos), [part.foldedPos]);
  const explodeVec = useMemo(
    () => new THREE.Vector3(...part.foldedPos).add(new THREE.Vector3(...part.explodeOffset)),
    [part.foldedPos, part.explodeOffset]
  );
  // Settle unfolded paper piece flush on the cutting mat
  const unfoldedVec = useMemo(
    () => new THREE.Vector3(part.unfoldedPos[0], 0.045, part.unfoldedPos[2]),
    [part.unfoldedPos]
  );

  const foldedQuat = useMemo(
    () => new THREE.Quaternion().setFromEuler(new THREE.Euler(...part.foldedRot)),
    [part.foldedRot]
  );
  const unfoldedQuat = useMemo(
    () => new THREE.Quaternion().setFromEuler(new THREE.Euler(...part.unfoldedRot)),
    [part.unfoldedRot]
  );

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpQuat = useMemo(() => new THREE.Quaternion(), []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    currentProgress.current = THREE.MathUtils.damp(
      currentProgress.current,
      unfoldProgress,
      8,
      delta
    );
    const u = currentProgress.current;

    if (u <= 0.4) {
      const t = easeInOutCubic(u / 0.4);
      tmpPos.lerpVectors(foldedVec, explodeVec, t);
      tmpQuat.slerpQuaternions(foldedQuat, unfoldedQuat, t * 0.16);
      groupRef.current.scale.set(1, 1, 1);
    } else {
      const t = easeInOutCubic((u - 0.4) / 0.6);
      tmpPos.lerpVectors(explodeVec, unfoldedVec, t);
      tmpQuat.slerpQuaternions(foldedQuat, unfoldedQuat, 0.16 + t * 0.84);
      // Smoothly flatten 3D volume into crisp paper-thin sheet pieces on the cutting mat
      const flattenThickness = THREE.MathUtils.lerp(1, 0.075, t);
      const spreadScale = THREE.MathUtils.lerp(1, 1.06, t);
      groupRef.current.scale.set(spreadScale, spreadScale, flattenThickness);
    }

    groupRef.current.position.copy(tmpPos);
    groupRef.current.quaternion.copy(tmpQuat);
  });

  const baseColor = useMemo(() => {
    if (colorMode === "cardstock") return "#FAF9F6";
    if (colorMode === "blueprint") return "#D1FAE5";
    return palette[part.colorSlot];
  }, [colorMode, palette, part.colorSlot]);

  const edgeColor =
    colorMode === "blueprint"
      ? "#10B981"
      : isSelected
      ? "#059669"
      : "#111C18";

  return (
    <group ref={groupRef}>
      <mesh
        geometry={geometry}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelect(part.id);
        }}
      >
        <meshStandardMaterial
          color={baseColor}
          flatShading
          roughness={colorMode === "cardstock" ? 0.88 : 0.72}
          metalness={0.04}
          emissive={isSelected ? "#059669" : "#000000"}
          emissiveIntensity={isSelected ? 0.18 : 0}
          wireframe={showWireframe}
        />
      </mesh>

      <lineSegments geometry={edgesGeometry}>
        <lineBasicMaterial
          color={edgeColor}
          transparent
          opacity={isSelected ? 0.95 : showWireframe ? 0.78 : 0.36}
        />
      </lineSegments>

      {showLabels && (
        <PartBadgeSprite label={part.id} isSelected={isSelected} />
      )}
    </group>
  );
}

interface CameraRigProps {
  cameraPreset: CameraPreset;
  presetId: ModelArchetypeId;
  modelScale: number;
  resetSignal: number;
  autoRotate: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}

function getCameraPose(
  cameraPreset: CameraPreset,
  presetId: ModelArchetypeId,
  modelScale: number
): { pos: [number, number, number]; target: [number, number, number] } {
  // Give taller models (stag antlers, owl tufts) and larger scaleCm generous headroom
  const heightBonus = presetId === "stag" ? 1.24 : presetId === "owl" ? 1.12 : 1.0;
  const distFactor = Math.max(1, modelScale * 1.05) * heightBonus;
  const targetY = presetId === "stag" ? 1.18 * modelScale : 0.98 * modelScale;

  switch (cameraPreset) {
    case "front":
      return {
        pos: [0, 1.38 * distFactor, 4.95 * distFactor],
        target: [0, targetY, 0],
      };
    case "side":
      return {
        pos: [5.05 * distFactor, 1.38 * distFactor, 0],
        target: [0, targetY, 0],
      };
    case "top":
      return {
        pos: [0, 6.2 * distFactor, 0.25],
        target: [0, 0.1, 0],
      };
    case "perspective":
    default:
      return {
        pos: [4.05 * distFactor, 2.85 * distFactor, 4.75 * distFactor],
        target: [0, targetY, 0.08],
      };
  }
}

function CameraRig({
  cameraPreset,
  presetId,
  modelScale,
  resetSignal,
  autoRotate,
  controlsRef,
}: CameraRigProps) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(4.2, 2.9, 4.9));
  const desiredTarget = useRef(new THREE.Vector3(0, 1.0, 0.08));
  const isTransitioning = useRef(false);

  useEffect(() => {
    const cfg = getCameraPose(cameraPreset, presetId, modelScale);
    desiredPos.current.set(...cfg.pos);
    desiredTarget.current.set(...cfg.target);
    isTransitioning.current = true;
  }, [cameraPreset, presetId, modelScale, resetSignal]);

  useFrame((_, delta) => {
    if (!isTransitioning.current || !controlsRef.current) return;
    camera.position.lerp(desiredPos.current, 1 - Math.exp(-7 * delta));
    controlsRef.current.target.lerp(desiredTarget.current, 1 - Math.exp(-7 * delta));
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.03 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.03
    ) {
      isTransitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={1.8}
      maxDistance={12}
      maxPolarAngle={Math.PI / 2 - 0.04}
      autoRotate={autoRotate}
      autoRotateSpeed={1.25}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

interface Viewport3DCanvasProps {
  preset: ModelPreset;
  detailLevel: DetailLevel;
  palette: PaletteColors;
  colorMode: ColorMode;
  unfoldProgress: number;
  scaleCm: number;
  showWireframe: boolean;
  showLabels: boolean;
  autoRotate: boolean;
  cameraPreset: CameraPreset;
  resetCameraSignal: number;
  selectedPartId: string | null;
  onSelectPart: (partId: string | null) => void;
}

export default function Viewport3DCanvas({
  preset,
  detailLevel,
  palette,
  colorMode,
  unfoldProgress,
  scaleCm,
  showWireframe,
  showLabels,
  autoRotate,
  cameraPreset,
  resetCameraSignal,
  selectedPartId,
  onSelectPart,
}: Viewport3DCanvasProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const modelScale = 0.85 + ((scaleCm - 14) / 22) * 0.35;

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [4.2, 2.9, 4.9], fov: 38, near: 0.1, far: 60 }}
      onPointerMissed={() => onSelectPart(null)}
      className="h-full w-full"
    >
      <color
        attach="background"
        args={[colorMode === "blueprint" ? "#0F1A17" : "#EEF3F0"]}
      />

      {/* Studio Lighting Rig */}
      <hemisphereLight
        args={[
          "#FFFFFF",
          colorMode === "blueprint" ? "#172A24" : "#CBD7D0",
          0.95,
        ]}
      />
      <directionalLight
        position={[4.5, 7.5, 5.5]}
        intensity={1.35}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
      >
        <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5, 0.5, 22]} />
      </directionalLight>
      <directionalLight position={[-4, 3, -4]} intensity={0.45} color="#D1FAE5" />
      <pointLight position={[0, 3.5, -3]} intensity={0.35} color="#FEF3C7" />

      {/* Studio Cutting Mat Surface */}
      <group position={[0, -0.01, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[14, 14]} />
          <meshStandardMaterial
            color={colorMode === "blueprint" ? "#13231E" : "#E3EBE6"}
            roughness={0.95}
          />
        </mesh>
        <gridHelper
          args={[
            10,
            20,
            colorMode === "blueprint" ? "#10B981" : "#94A89D",
            colorMode === "blueprint" ? "#1E3A31" : "#CDD8D2",
          ]}
          position={[0, 0.005, 0]}
        />
      </group>

      {/* Active Low-Poly Origami Model */}
      <group scale={modelScale}>
        {preset.parts.map((part) => (
          <PartMesh
            key={`${preset.id}-${part.id}`}
            part={part}
            detailLevel={detailLevel}
            palette={palette}
            colorMode={colorMode}
            unfoldProgress={unfoldProgress}
            showWireframe={showWireframe}
            showLabels={showLabels}
            isSelected={selectedPartId === part.id}
            onSelect={(id) => onSelectPart(id === selectedPartId ? null : id)}
          />
        ))}
      </group>

      <CameraRig
        cameraPreset={cameraPreset}
        presetId={preset.id}
        modelScale={modelScale}
        resetSignal={resetCameraSignal}
        autoRotate={autoRotate}
        controlsRef={controlsRef}
      />
    </Canvas>
  );
}
