import { Database, Play, RotateCcw } from "lucide-react";

import {
  ALLOW_DEMO_FALLBACK,
  type AnalysisExtentStatus,
} from "@/lib/config/studyAreas";
import type {
  AnalysisPhase,
  AnalysisResult,
  GridMetrics,
  GridSizeMeters,
  MetricKey,
} from "@/types/analysis";

import { AnalysisStatus } from "./AnalysisStatus";
import { CellInspector } from "./CellInspector";
import { GridSizeSelector } from "./GridSizeSelector";
import { LayerControls } from "./LayerControls";
import { Legend } from "./Legend";
import { MetricSelector } from "./MetricSelector";
import { StudyAreaSelector } from "./StudyAreaSelector";

interface SidebarProps {
  extentStatus: AnalysisExtentStatus;
  gridSize: GridSizeMeters;
  selectedMetric: MetricKey;
  showGrid: boolean;
  showRoads: boolean;
  selectedCell: GridMetrics | null;
  result: AnalysisResult | null;
  phase: AnalysisPhase;
  error: string | null;
  onGridSizeChange: (size: GridSizeMeters) => void;
  onMetricChange: (metric: MetricKey) => void;
  onGridVisibilityChange: (visible: boolean) => void;
  onRoadsVisibilityChange: (visible: boolean) => void;
  onCellClose: () => void;
  onAnalyze: () => void;
  onAnalyzeDemo: () => void;
}

export function Sidebar({
  extentStatus,
  gridSize,
  selectedMetric,
  showGrid,
  showRoads,
  selectedCell,
  result,
  phase,
  error,
  onGridSizeChange,
  onMetricChange,
  onGridVisibilityChange,
  onRoadsVisibilityChange,
  onCellClose,
  onAnalyze,
  onAnalyzeDemo,
}: SidebarProps) {
  const isBusy = ["fetching", "grid", "metrics"].includes(phase);

  return (
    <aside className="z-10 flex max-h-[46%] w-full shrink-0 flex-col border-b border-[#cbd2cf] bg-[#f8f7f2] md:max-h-none md:w-[304px] md:border-r md:border-b-0">
      <div className="sidebar-scroll flex-1 space-y-5 overflow-y-auto p-4 md:p-5">
        <StudyAreaSelector extentStatus={extentStatus} />
        <GridSizeSelector
          value={gridSize}
          disabled={isBusy}
          onChange={onGridSizeChange}
        />
        <AnalysisStatus
          phase={phase}
          source={result?.source ?? null}
          error={error}
        />

        {selectedCell ? (
          <CellInspector cell={selectedCell} onClose={onCellClose} />
        ) : null}

        <div className="border-t border-[#d5dad7] pt-5">
          <MetricSelector
            value={selectedMetric}
            disabled={!result}
            onChange={onMetricChange}
          />
        </div>
        <LayerControls
          showGrid={showGrid}
          showRoads={showRoads}
          disabled={!result}
          onGridChange={onGridVisibilityChange}
          onRoadsChange={onRoadsVisibilityChange}
        />
        {result ? (
          <Legend metric={selectedMetric} metrics={result.metrics} />
        ) : null}
      </div>

      <div className="shrink-0 border-t border-[#d2d8d5] bg-[#f8f7f2] p-3.5">
        {phase === "error" && ALLOW_DEMO_FALLBACK ? (
          <button
            type="button"
            onClick={onAnalyzeDemo}
            className="mb-2 flex h-9 w-full items-center justify-center gap-2 border border-[#c89458] bg-[#fff8ec] text-[10px] font-bold tracking-[0.1em] text-[#8b572b] uppercase transition-colors hover:bg-[#fff1da]"
          >
            <Database size={13} /> Use clearly labeled demo data
          </button>
        ) : null}
        <button
          type="button"
          onClick={onAnalyze}
          disabled={isBusy || !extentStatus.ready}
          className="flex h-11 w-full items-center justify-center gap-2 bg-[#173f47] text-xs font-bold tracking-[0.12em] text-white uppercase transition-colors hover:bg-[#24575c] disabled:cursor-wait disabled:bg-[#7a8d90]"
        >
          {result ? <RotateCcw size={14} /> : <Play size={14} fill="currentColor" />}
          {isBusy
            ? "Analysis in progress"
            : !extentStatus.ready
              ? "Zoom in to analyze"
              : phase === "error"
                ? "Retry live analysis"
                : "Analyze current view"}
        </button>
      </div>
    </aside>
  );
}
