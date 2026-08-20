import type { MetricKey } from "@/types/analysis";

export interface MetricDefinition {
  key: MetricKey;
  label: string;
  shortLabel: string;
  unit: string;
  decimals: number;
  description: string;
}

export const METRIC_DEFINITIONS: readonly MetricDefinition[] = [
  {
    key: "qualityScore",
    label: "Quality Proxy",
    shortLabel: "Quality",
    unit: "/ 100",
    decimals: 0,
    description: "Experimental, area-relative intrinsic indicator",
  },
  {
    key: "roadDensity",
    label: "Road Density",
    shortLabel: "Density",
    unit: "km/km²",
    decimals: 2,
    description: "Road length divided by grid-cell area",
  },
  {
    key: "roadLengthKm",
    label: "Road Length",
    shortLabel: "Length",
    unit: "km",
    decimals: 2,
    description: "Clipped road length inside each cell",
  },
  {
    key: "intersectionCount",
    label: "Intersections",
    shortLabel: "Junctions",
    unit: "nodes",
    decimals: 0,
    description: "Unique shared road vertices",
  },
  {
    key: "contributorCount",
    label: "Contributors",
    shortLabel: "Contributors",
    unit: "UIDs",
    decimals: 0,
    description: "Contributors represented by current road objects",
  },
  {
    key: "averageDaysSinceEdit",
    label: "Edit Recency",
    shortLabel: "Edit age",
    unit: "days",
    decimals: 0,
    description: "Average age of latest-version timestamps",
  },
] as const;

export const QUALITY_COLORS = [
  "#8e3b46",
  "#cf6b57",
  "#e6bd6f",
  "#8dbb92",
  "#2f7d71",
] as const;

export const SEQUENTIAL_COLORS = [
  "#f4f0e7",
  "#c8ded3",
  "#79b8a4",
  "#307c74",
  "#123f4a",
] as const;

export const QUALITY_WEIGHTS = {
  roadDensity: 0.35,
  intersections: 0.3,
  contributors: 0.15,
  recency: 0.2,
} as const;

export const getMetricDefinition = (key: MetricKey): MetricDefinition =>
  METRIC_DEFINITIONS.find((metric) => metric.key === key) ??
  METRIC_DEFINITIONS[0];
