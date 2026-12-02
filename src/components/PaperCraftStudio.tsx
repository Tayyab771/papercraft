"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  CheckCircle2,
  Columns2,
  FileSpreadsheet,
  Sparkles,
} from "lucide-react";
import { MODEL_PRESETS } from "@/data/presets";
import {
  downloadModelOBJ,
  downloadTemplatePDF,
  downloadTemplateSVG,
  SheetRenderOptions,
} from "@/lib/exportUtils";
import { analyzeUploadedImage } from "@/lib/imagePalette";
import { getSheetsForScale } from "@/lib/templateUtils";
import {
  CameraPreset,
  ColorMode,
  DetailLevel,
  ModelArchetypeId,
  PaperSize,
  TemplateSheet,
  UploadedImageInfo,
  WorkflowStep,
  WorkspaceViewMode,
} from "@/types/papercraft";
import { AssemblyGuideModal } from "./AssemblyGuideModal";
import { ControlSidebar } from "./ControlSidebar";
import { ExportModal } from "./ExportModal";
import { GenerationOverlay } from "./GenerationOverlay";
import { Header } from "./Header";
import { PrintSheetLayout } from "./PrintSheetLayout";
import { TemplatePreview2D } from "./TemplatePreview2D";
import { Viewport3D } from "./Viewport3D";

export function PaperCraftStudio() {
  const [activePresetId, setActivePresetId] = useState<ModelArchetypeId>("fox");
  const [projectTitle, setProjectTitle] = useState<string>("Origami Woodland Fox");
  const [uploadedImage, setUploadedImage] = useState<UploadedImageInfo | null>(null);
  const [useUploadedPalette, setUseUploadedPalette] = useState<boolean>(true);

  const [detailLevel, setDetailLevel] = useState<DetailLevel>("medium");
  const [paperSize, setPaperSize] = useState<PaperSize>("A4");
  const [scaleCm, setScaleCm] = useState<number>(22);
  const [colorMode, setColorMode] = useState<ColorMode>("palette");

  const [viewMode, setViewMode] = useState<WorkspaceViewMode>("split");
  const [activeSheetNumber, setActiveSheetNumber] = useState<number>(1);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);

  // 3D viewport & unfold states
  const [unfoldProgress, setUnfoldProgress] = useState<number>(0);
  const [isUnfoldPlaying, setIsUnfoldPlaying] = useState<boolean>(false);
  const unfoldDirectionRef = useRef<1 | -1>(1);
  const [showWireframe, setShowWireframe] = useState<boolean>(false);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("perspective");
  const [resetCameraSignal, setResetCameraSignal] = useState<number>(0);

  // Generation pipeline states
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationProgress, setGenerationProgress] = useState<number>(0);
  const [hasGenerated, setHasGenerated] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals & export state
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);

  const activePreset = MODEL_PRESETS[activePresetId];

  const activeSheets = useMemo(
    () => getSheetsForScale(activePreset, scaleCm),
    [activePreset, scaleCm]
  );

  const activePalette = useMemo(() => {
    if (uploadedImage && useUploadedPalette) {
      return uploadedImage.palette;
    }
    return activePreset.defaultPalette;
  }, [uploadedImage, useUploadedPalette, activePreset]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    return () => {
      if (uploadedImage?.url.startsWith("blob:")) {
        URL.revokeObjectURL(uploadedImage.url);
      }
    };
  }, [uploadedImage]);

  // Simulated AI generation animation loop
  useEffect(() => {
    if (!isGenerating) return;
    const start = performance.now();
    const durationMs = 2400;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      setGenerationProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setIsGenerating(false);
        setHasGenerated(true);
        setUnfoldProgress(0);
        setIsUnfoldPlaying(false);
        setAutoRotate(true);
        showToast(
          `Generated ${activePreset.parts.length} low-poly parts across ${activeSheets.length} ${paperSize} sheets.`
        );
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isGenerating, activePreset, activeSheets.length, paperSize, showToast]);

  // Smooth unfold playback loop
  useEffect(() => {
    if (!isUnfoldPlaying) return;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      const speed = 0.28;

      setUnfoldProgress((prev) => {
        const next = prev + unfoldDirectionRef.current * speed * dt;
        if (next >= 1) {
          setIsUnfoldPlaying(false);
          unfoldDirectionRef.current = -1;
          return 1;
        }
        if (next <= 0) {
          setIsUnfoldPlaying(false);
          unfoldDirectionRef.current = 1;
          return 0;
        }
        return next;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isUnfoldPlaying]);

  const handleToggleUnfoldPlay = useCallback(() => {
    setIsUnfoldPlaying((playing) => {
      if (!playing) {
        if (unfoldProgress >= 0.98) unfoldDirectionRef.current = -1;
        else if (unfoldProgress <= 0.02) unfoldDirectionRef.current = 1;
      }
      return !playing;
    });
  }, [unfoldProgress]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsExportOpen(false);
        setIsGuideOpen(false);
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.code === "Space") {
        e.preventDefault();
        handleToggleUnfoldPlay();
      } else if (e.key === "1") {
        setViewMode("3d");
      } else if (e.key === "2") {
        setViewMode("split");
      } else if (e.key === "3") {
        setViewMode("2d");
      } else if (e.key.toLowerCase() === "r") {
        setCameraPreset("perspective");
        setResetCameraSignal((n) => n + 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleToggleUnfoldPlay]);

  const handleSelectPreset = (id: ModelArchetypeId) => {
    setActivePresetId(id);
    if (!uploadedImage) {
      setProjectTitle(MODEL_PRESETS[id].name);
    }
    setActiveSheetNumber(1);
    setSelectedPartId(null);
    setUnfoldProgress(0);
    setIsUnfoldPlaying(false);
    setCameraPreset("perspective");
    setResetCameraSignal((n) => n + 1);
  };

  const handleUploadFile = async (file: File) => {
    const info = await analyzeUploadedImage(file);
    setUploadedImage(info);
    setUseUploadedPalette(true);
    setActivePresetId(info.suggestedArchetype);
    const cleanBase = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
    setProjectTitle(cleanBase || "Custom PaperCraft");
    setSelectedPartId(null);
    setActiveSheetNumber(1);
    setHasGenerated(false);
    showToast("Image analyzed! Click 'Generate 3D & Unfold' to build your model.");
  };

  const handleClearUpload = () => {
    setUploadedImage(null);
    setProjectTitle(activePreset.name);
    setSelectedPartId(null);
  };

  const handleStartGenerate = () => {
    setAutoRotate(false);
    setGenerationProgress(4);
    setIsGenerating(true);
  };

  const handleSkipGeneration = () => {
    setIsGenerating(false);
    setGenerationProgress(100);
    setHasGenerated(true);
    setUnfoldProgress(0);
    showToast(
      `Ready: ${activePreset.parts.length} parts packed onto ${activeSheets.length} ${paperSize} sheets.`
    );
  };

  const renderOptions: SheetRenderOptions = {
    paperSize,
    colorMode,
    palette: activePalette,
    projectTitle,
    scaleCm,
    showTabs: true,
    showFolds: true,
    showLabels: true,
  };

  const handleDownloadSvg = (sheet: TemplateSheet) => {
    downloadTemplateSVG(sheet, activeSheets.length, renderOptions);
    showToast(`Downloaded Sheet ${sheet.sheetNumber} SVG vector file.`);
  };

  const handleDownloadPdf = async () => {
    setIsExportingPdf(true);
    try {
      await downloadTemplatePDF(activeSheets, renderOptions);
      showToast(`Downloaded ${paperSize} vector multi-page PDF template.`);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleDownloadObj = () => {
    downloadModelOBJ(activePreset, detailLevel, scaleCm, projectTitle);
    showToast("Downloaded 3D Wavefront .OBJ mesh.");
  };

  const handlePrint = () => {
    window.print();
  };

  const workflowStep: WorkflowStep = !hasGenerated
    ? "upload"
    : viewMode === "2d"
    ? "template"
    : "mesh";

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F8F7]">
      <Header
        projectTitle={projectTitle}
        onProjectTitleChange={setProjectTitle}
        activePresetId={activePresetId}
        onSelectPreset={handleSelectPreset}
        workflowStep={workflowStep}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        onOpenGuide={() => setIsGuideOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        onQuickPrint={handlePrint}
      />

      {/* Main Studio Workspace (side-by-side from md 768px upward) */}
      <main className="no-print mx-auto flex w-full max-w-[1680px] flex-1 flex-col md:flex-row md:overflow-hidden">
        <ControlSidebar
          activePreset={activePreset}
          onSelectPreset={handleSelectPreset}
          uploadedImage={uploadedImage}
          onUploadFile={handleUploadFile}
          onClearUpload={handleClearUpload}
          useUploadedPalette={useUploadedPalette}
          onToggleUploadedPalette={setUseUploadedPalette}
          activePalette={activePalette}
          detailLevel={detailLevel}
          onChangeDetailLevel={setDetailLevel}
          paperSize={paperSize}
          onChangePaperSize={setPaperSize}
          scaleCm={scaleCm}
          onChangeScaleCm={setScaleCm}
          colorMode={colorMode}
          onChangeColorMode={setColorMode}
          isGenerating={isGenerating}
          hasGenerated={hasGenerated}
          onGenerate={handleStartGenerate}
        />

        {/* Right Viewport Area */}
        <section className="relative flex flex-1 flex-col overflow-hidden">
          {/* Viewport Mode Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFE7E2] bg-white px-4 py-2">
            <div className="flex items-center gap-1 rounded-xl bg-[#EEF3F0] p-1">
              {(
                [
                  { id: "3d", label: "3D Preview", icon: Box },
                  { id: "split", label: "Split Studio", icon: Columns2 },
                  { id: "2d", label: "2D Template", icon: FileSpreadsheet },
                ] as {
                  id: WorkspaceViewMode;
                  label: string;
                  icon: React.ComponentType<{ className?: string }>;
                }[]
              ).map((tab) => {
                const Icon = tab.icon;
                const active = viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setViewMode(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-white text-emerald-800 shadow-2xs"
                        : "text-slate-600 hover:text-[#111C18]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              {!hasGenerated ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800 ring-1 ring-amber-200">
                  <Sparkles className="h-3 w-3" />
                  Image ready — click Generate 3D &amp; Unfold
                </span>
              ) : (
                <span className="hidden items-center gap-1.5 text-[11px] text-slate-500 sm:inline-flex">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Manifold &amp; Unfold Ready · Drag to orbit, scroll to zoom
                </span>
              )}
            </div>
          </div>

          {/* Interactive Canvas / Split / 2D Panels */}
          <div className="relative flex-1 overflow-hidden">
            {viewMode === "3d" && (
              <div className="h-[520px] md:h-[calc(100vh-114px)]">
                <Viewport3D
                  preset={activePreset}
                  detailLevel={detailLevel}
                  palette={activePalette}
                  colorMode={colorMode}
                  unfoldProgress={unfoldProgress}
                  onChangeUnfoldProgress={(v) => {
                    setIsUnfoldPlaying(false);
                    setUnfoldProgress(v);
                  }}
                  isUnfoldPlaying={isUnfoldPlaying}
                  onToggleUnfoldPlay={handleToggleUnfoldPlay}
                  scaleCm={scaleCm}
                  showWireframe={showWireframe}
                  onToggleWireframe={() => setShowWireframe((v) => !v)}
                  showLabels={showLabels}
                  onToggleLabels={() => setShowLabels((v) => !v)}
                  autoRotate={autoRotate}
                  onToggleAutoRotate={() => setAutoRotate((v) => !v)}
                  cameraPreset={cameraPreset}
                  onChangeCameraPreset={setCameraPreset}
                  resetCameraSignal={resetCameraSignal}
                  onResetCamera={() => {
                    setCameraPreset("perspective");
                    setResetCameraSignal((n) => n + 1);
                  }}
                  selectedPartId={selectedPartId}
                  onSelectPart={setSelectedPartId}
                  onJumpToSheetPart={(sheetNum) => {
                    setActiveSheetNumber(Math.min(sheetNum, activeSheets.length));
                    setViewMode("2d");
                  }}
                />
              </div>
            )}

            {viewMode === "2d" && (
              <div className="h-[600px] md:h-[calc(100vh-114px)]">
                <TemplatePreview2D
                  preset={activePreset}
                  sheets={activeSheets}
                  projectTitle={projectTitle}
                  paperSize={paperSize}
                  scaleCm={scaleCm}
                  colorMode={colorMode}
                  palette={activePalette}
                  activeSheetNumber={activeSheetNumber}
                  onChangeSheetNumber={setActiveSheetNumber}
                  selectedPartId={selectedPartId}
                  onSelectPart={setSelectedPartId}
                  onDownloadSvg={handleDownloadSvg}
                  onDownloadPdf={handleDownloadPdf}
                  onPrint={handlePrint}
                  isExportingPdf={isExportingPdf}
                />
              </div>
            )}

            {viewMode === "split" && (
              <div className="grid grid-cols-1 xl:grid-cols-2 md:h-[calc(100vh-114px)] md:overflow-y-auto xl:overflow-hidden">
                <div className="h-[440px] border-b border-[#DFE7E2] xl:h-full xl:border-b-0 xl:border-r">
                  <Viewport3D
                    preset={activePreset}
                    detailLevel={detailLevel}
                    palette={activePalette}
                    colorMode={colorMode}
                    unfoldProgress={unfoldProgress}
                    onChangeUnfoldProgress={(v) => {
                      setIsUnfoldPlaying(false);
                      setUnfoldProgress(v);
                    }}
                    isUnfoldPlaying={isUnfoldPlaying}
                    onToggleUnfoldPlay={handleToggleUnfoldPlay}
                    scaleCm={scaleCm}
                    showWireframe={showWireframe}
                    onToggleWireframe={() => setShowWireframe((v) => !v)}
                    showLabels={showLabels}
                    onToggleLabels={() => setShowLabels((v) => !v)}
                    autoRotate={autoRotate}
                    onToggleAutoRotate={() => setAutoRotate((v) => !v)}
                    cameraPreset={cameraPreset}
                    onChangeCameraPreset={setCameraPreset}
                    resetCameraSignal={resetCameraSignal}
                    onResetCamera={() => {
                      setCameraPreset("perspective");
                      setResetCameraSignal((n) => n + 1);
                    }}
                    selectedPartId={selectedPartId}
                    onSelectPart={setSelectedPartId}
                  />
                </div>
                <div className="h-[520px] xl:h-full overflow-hidden">
                  <TemplatePreview2D
                    preset={activePreset}
                    sheets={activeSheets}
                    projectTitle={projectTitle}
                    paperSize={paperSize}
                    scaleCm={scaleCm}
                    colorMode={colorMode}
                    palette={activePalette}
                    activeSheetNumber={activeSheetNumber}
                    onChangeSheetNumber={setActiveSheetNumber}
                    selectedPartId={selectedPartId}
                    onSelectPart={setSelectedPartId}
                    onDownloadSvg={handleDownloadSvg}
                    onDownloadPdf={handleDownloadPdf}
                    onPrint={handlePrint}
                    isExportingPdf={isExportingPdf}
                  />
                </div>
              </div>
            )}

            {/* Simulated Generation Overlay */}
            {isGenerating && (
              <GenerationOverlay
                progress={generationProgress}
                activePreset={activePreset}
                uploadedImage={uploadedImage}
                detailLevel={detailLevel}
                onSkip={handleSkipGeneration}
              />
            )}
          </div>
        </section>
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-900/20 bg-[#0F1A17] px-4 py-2.5 text-xs font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modals */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        preset={activePreset}
        sheets={activeSheets}
        projectTitle={projectTitle}
        paperSize={paperSize}
        scaleCm={scaleCm}
        detailLevel={detailLevel}
        isExportingPdf={isExportingPdf}
        onPrint={handlePrint}
        onDownloadPdf={handleDownloadPdf}
        onDownloadSvg={handleDownloadSvg}
        onDownloadObj={handleDownloadObj}
      />

      <AssemblyGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        paperWeightGsm={activePreset.paperWeightGsm}
      />

      {/* Dedicated Hidden Print Output */}
      <PrintSheetLayout
        sheets={activeSheets}
        projectTitle={projectTitle}
        paperSize={paperSize}
        scaleCm={scaleCm}
        colorMode={colorMode}
        palette={activePalette}
      />
    </div>
  );
}
