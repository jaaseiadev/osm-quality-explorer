"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { createDemoRoads } from "@/lib/osm/mock";
import { fetchOSMRoads } from "@/lib/osm/overpass";
import { attachMetricsToGrid, generateSpatialGrid } from "@/lib/spatial/grid";
import { calculateGridMetrics } from "@/lib/spatial/metrics";
import { scoreGridMetrics } from "@/lib/spatial/scoring";
import type {
  AnalysisPhase,
  AnalysisResult,
  GridSizeMeters,
  StudyArea,
} from "@/types/analysis";

interface UseOSMAnalysisResult {
  phase: AnalysisPhase;
  result: AnalysisResult | null;
  activeStudyArea: StudyArea | null;
  error: string | null;
  analyze: (studyArea: StudyArea) => Promise<void>;
  analyzeDemo: (studyArea: StudyArea) => Promise<void>;
  reset: () => void;
}

const yieldToBrowser = (): Promise<void> =>
  new Promise((resolve) => window.setTimeout(resolve, 30));

const describeError = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  return "The analysis could not be completed. Please try again.";
};

export const useOSMAnalysis = (
  gridSizeMeters: GridSizeMeters,
): UseOSMAnalysisResult => {
  const [phase, setPhase] = useState<AnalysisPhase>("idle");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [activeStudyArea, setActiveStudyArea] = useState<StudyArea | null>(null);
  const [error, setError] = useState<string | null>(null);
  const activeRequest = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      activeRequest.current?.abort();
    },
    [],
  );

  const runAnalysis = useCallback(
    async (source: "live" | "demo", studyArea: StudyArea) => {
      activeRequest.current?.abort();
      const controller = new AbortController();
      activeRequest.current = controller;
      setActiveStudyArea(studyArea);
      setResult(null);
      setError(null);
      setPhase("fetching");

      try {
        const roads =
          source === "demo"
            ? createDemoRoads(studyArea)
            : await fetchOSMRoads(studyArea, controller.signal);
        if (controller.signal.aborted) return;

        setPhase("grid");
        await yieldToBrowser();
        const spatialGrid = generateSpatialGrid(studyArea, gridSizeMeters);

        setPhase("metrics");
        await yieldToBrowser();
        const analyzedAt = new Date();
        const calculation = calculateGridMetrics(
          spatialGrid,
          roads,
          analyzedAt,
        );
        const metrics = scoreGridMetrics(calculation.metrics);
        const grid = attachMetricsToGrid(spatialGrid, metrics);
        const representedContributors = new Set(
          roads.features.flatMap((road) =>
            road.properties.uid === null ? [] : [road.properties.uid],
          ),
        );

        if (controller.signal.aborted) return;
        setResult({
          source,
          studyArea,
          roads,
          grid,
          metrics,
          intersections: calculation.intersections,
          summary: {
            gridCellCount: grid.features.length,
            totalRoadLengthKm: metrics.reduce(
              (total, metric) => total + metric.roadLengthKm,
              0,
            ),
            roadFeatureCount: roads.features.length,
            intersectionCount: calculation.intersections.features.length,
            contributorCount: representedContributors.size,
            analyzedAt: analyzedAt.toISOString(),
          },
        });
        setPhase("complete");
      } catch (analysisError) {
        if (controller.signal.aborted) return;
        setError(describeError(analysisError));
        setPhase("error");
      } finally {
        if (activeRequest.current === controller) activeRequest.current = null;
      }
    },
    [gridSizeMeters],
  );

  const reset = useCallback(() => {
    activeRequest.current?.abort();
    activeRequest.current = null;
    setPhase("idle");
    setResult(null);
    setActiveStudyArea(null);
    setError(null);
  }, []);

  return {
    phase,
    result,
    activeStudyArea,
    error,
    analyze: (studyArea) => runAnalysis("live", studyArea),
    analyzeDemo: (studyArea) => runAnalysis("demo", studyArea),
    reset,
  };
};
