"use client";

import { useCallback, useState } from "react";
import { FlaskConical, Info, MapPinned } from "lucide-react";

import { MapView } from "@/components/map/MapView";
import { MethodologyPanel } from "@/components/MethodologyPanel";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { StatusBar } from "@/components/StatusBar";
import { useOSMAnalysis } from "@/hooks/useOSMAnalysis";
import {
  DEFAULT_GRID_SIZE,
  getAnalysisExtentStatus,
  PHILIPPINES_MAP_SCOPE,
} from "@/lib/config/studyAreas";
import { getMetricDefinition } from "@/lib/config/metrics";
import type {
  GridMetrics,
  GridSizeMeters,
  MetricKey,
} from "@/types/analysis";

export function ExplorerShell() {
  const [gridSize, setGridSize] =
    useState<GridSizeMeters>(DEFAULT_GRID_SIZE);
  const [selectedMetric, setSelectedMetric] =
    useState<MetricKey>("qualityScore");
  const [showGrid, setShowGrid] = useState(true);
  const [showRoads, setShowRoads] = useState(true);
  const [selectedCell, setSelectedCell] = useState<GridMetrics | null>(null);
  const [methodologyOpen, setMethodologyOpen] = useState(false);
  const [viewportArea, setViewportArea] = useState(PHILIPPINES_MAP_SCOPE);
  const analysis = useOSMAnalysis(gridSize);
  const extentStatus = getAnalysisExtentStatus(viewportArea, gridSize);
  const metricDefinition = getMetricDefinition(selectedMetric);

  const handleGridSizeChange = useCallback(
    (size: GridSizeMeters) => {
      setGridSize(size);
      setSelectedCell(null);
      analysis.reset();
    },
    [analysis],
  );

  const handleAnalyze = useCallback(() => {
    if (!getAnalysisExtentStatus(viewportArea, gridSize).ready) return;
    setSelectedCell(null);
    void analysis.analyze(viewportArea);
  }, [analysis, gridSize, viewportArea]);

  const handleAnalyzeDemo = useCallback(() => {
    setSelectedCell(null);
    void analysis.analyzeDemo(analysis.activeStudyArea ?? viewportArea);
  }, [analysis, viewportArea]);

  return (
    <div className="flex h-dvh min-h-[560px] flex-col bg-[#f4f3ee] text-[#17343a]">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#cfd5d2] bg-[#faf9f5] px-4 md:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid size-8 place-items-center border border-[#214c52] bg-[#173f47] text-[#f5f5ed]">
            <MapPinned size={17} strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-bold tracking-[0.08em] text-[#15383f] uppercase">
              OSM Quality Explorer
            </h1>
            <p className="hidden text-[10px] font-medium tracking-[0.14em] text-[#728488] uppercase sm:block">
              Nationwide road-network explorer
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {analysis.result?.source === "demo" ? (
            <span className="border border-[#d2a363] bg-[#fff7e8] px-2.5 py-1 text-[10px] font-bold tracking-[0.13em] text-[#945a2d] uppercase">
              Demo data
            </span>
          ) : null}
          <span className="hidden items-center gap-1.5 border border-[#b7c7c2] bg-[#eef3ee] px-2.5 py-1 text-[10px] font-bold tracking-[0.13em] text-[#42665f] uppercase sm:flex">
            <FlaskConical size={12} /> Research prototype
          </span>
          <button
            type="button"
            onClick={() => setMethodologyOpen(true)}
            className="grid size-8 place-items-center border border-[#cbd3d0] bg-white text-[#456269] transition-colors hover:bg-[#eef2ee]"
            aria-label="Open research methodology"
          >
            <Info size={16} />
          </button>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col md:flex-row">
        <Sidebar
          extentStatus={extentStatus}
          gridSize={gridSize}
          selectedMetric={selectedMetric}
          showGrid={showGrid}
          showRoads={showRoads}
          selectedCell={selectedCell}
          result={analysis.result}
          phase={analysis.phase}
          error={analysis.error}
          onGridSizeChange={handleGridSizeChange}
          onMetricChange={setSelectedMetric}
          onGridVisibilityChange={setShowGrid}
          onRoadsVisibilityChange={setShowRoads}
          onCellClose={() => setSelectedCell(null)}
          onAnalyze={handleAnalyze}
          onAnalyzeDemo={handleAnalyzeDemo}
        />

        <section className="relative min-h-[260px] flex-1">
          <MapView
            mapScope={PHILIPPINES_MAP_SCOPE}
            analysisArea={analysis.activeStudyArea}
            grid={analysis.result?.grid ?? null}
            roads={analysis.result?.roads ?? null}
            selectedMetric={selectedMetric}
            showGrid={showGrid}
            showRoads={showRoads}
            selectedGridId={selectedCell?.gridId ?? null}
            onCellSelect={setSelectedCell}
            onViewportChange={setViewportArea}
          />

          <div className="pointer-events-none absolute top-3 left-3 max-w-[230px] border border-[#c8d0cd] bg-[#fffef9]/95 px-3 py-2 shadow-sm md:top-4 md:left-4">
            <div className="flex items-center gap-2">
              <span
                className={`size-1.5 rounded-full ${
                  analysis.phase === "complete"
                    ? "bg-[#2f7d71]"
                    : analysis.phase === "error"
                      ? "bg-[#ae5d48]"
                      : "bg-[#95a3a2]"
                }`}
              />
              <p className="text-[9px] font-bold tracking-[0.15em] text-[#6e8285] uppercase">
                {analysis.result
                  ? metricDefinition.label
                  : analysis.activeStudyArea
                    ? "Selected analysis extent"
                    : "Nationwide map coverage"}
              </p>
            </div>
            <p className="mt-0.5 text-xs font-semibold text-[#173b42] md:text-sm">
              {analysis.activeStudyArea ? "Current map view" : "Philippines"}
            </p>
            {analysis.result ? (
              <p className="mt-0.5 text-[10px] text-[#738689]">
                {gridSize} m cells · click any cell to inspect
              </p>
            ) : (
              <p className="mt-0.5 text-[10px] text-[#738689]">
                Pan and zoom anywhere in the country
              </p>
            )}
          </div>

          {!analysis.result && analysis.phase === "idle" ? (
            <div className="pointer-events-none absolute right-3 bottom-3 hidden border border-[#cad2ce] bg-[#fdfcf7]/95 px-3 py-2 text-[10px] leading-4 text-[#667b7f] shadow-sm sm:block md:right-4 md:bottom-4">
              Zoom to a city or municipality until the current view is ready.
              <br />Live data loads only when you start an analysis.
            </div>
          ) : null}
        </section>
      </main>

      <StatusBar result={analysis.result} />
      <MethodologyPanel
        open={methodologyOpen}
        onClose={() => setMethodologyOpen(false)}
      />
    </div>
  );
}
