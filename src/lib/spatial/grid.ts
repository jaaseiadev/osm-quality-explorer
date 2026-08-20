import { area, squareGrid } from "@turf/turf";
import type { Feature, Polygon } from "geojson";

import type {
  AnalysisGrid,
  GridMetrics,
  GridSizeMeters,
  SpatialGrid,
  StudyArea,
} from "@/types/analysis";

export const generateSpatialGrid = (
  studyArea: StudyArea,
  gridSizeMeters: GridSizeMeters,
): SpatialGrid => {
  const generated = squareGrid(studyArea.bbox, gridSizeMeters, {
    units: "meters",
  });

  const features = generated.features.map((cell, index) => {
    const gridId = `cell-${String(index + 1).padStart(4, "0")}`;

    return {
      ...cell,
      id: gridId,
      properties: {
        gridId,
        cellAreaKm2: area(cell) / 1_000_000,
      },
    } satisfies Feature<Polygon, SpatialGrid["features"][number]["properties"]>;
  });

  return { type: "FeatureCollection", features };
};

export const attachMetricsToGrid = (
  grid: SpatialGrid,
  metrics: GridMetrics[],
): AnalysisGrid => {
  const metricsById = new Map(metrics.map((metric) => [metric.gridId, metric]));

  return {
    type: "FeatureCollection",
    features: grid.features.flatMap((cell) => {
      const cellMetrics = metricsById.get(cell.properties.gridId);
      return cellMetrics ? [{ ...cell, properties: cellMetrics }] : [];
    }),
  };
};
