import type { FeatureCollection, LineString, Point, Polygon } from "geojson";

export type StudyAreaBbox = [
  west: number,
  south: number,
  east: number,
  north: number,
];

export interface StudyArea {
  id: string;
  name: string;
  province: string;
  country: string;
  center: [longitude: number, latitude: number];
  bbox: StudyAreaBbox;
}

export type GridSizeMeters = 250 | 500 | 1000;

export type MetricKey =
  | "qualityScore"
  | "roadDensity"
  | "roadLengthKm"
  | "intersectionCount"
  | "contributorCount"
  | "averageDaysSinceEdit";

export interface RoadProperties {
  osmId: number;
  highway: string;
  name: string | null;
  user: string | null;
  uid: number | null;
  timestamp: string | null;
  version: number | null;
  changeset: number | null;
}

export type RoadFeatureCollection = FeatureCollection<LineString, RoadProperties>;

export interface BaseGridCellProperties {
  gridId: string;
  cellAreaKm2: number;
}

export interface GridMetrics extends BaseGridCellProperties {
  roadLengthKm: number;
  roadDensity: number;
  roadSegmentCount: number;
  intersectionCount: number;
  intersectionDensity: number;
  contributorCount: number;
  averageDaysSinceEdit: number | null;
  mostRecentEdit: string | null;
  qualityScore: number;
}

export type SpatialGrid = FeatureCollection<Polygon, BaseGridCellProperties>;
export type AnalysisGrid = FeatureCollection<Polygon, GridMetrics>;

export interface IntersectionProperties {
  roadCount: number;
}

export type IntersectionCollection = FeatureCollection<
  Point,
  IntersectionProperties
>;

export type AnalysisPhase =
  | "idle"
  | "fetching"
  | "grid"
  | "metrics"
  | "complete"
  | "error";

export interface AnalysisSummary {
  gridCellCount: number;
  totalRoadLengthKm: number;
  roadFeatureCount: number;
  intersectionCount: number;
  contributorCount: number;
  analyzedAt: string;
}

export interface AnalysisResult {
  source: "live" | "demo";
  studyArea: StudyArea;
  roads: RoadFeatureCollection;
  grid: AnalysisGrid;
  metrics: GridMetrics[];
  intersections: IntersectionCollection;
  summary: AnalysisSummary;
}
