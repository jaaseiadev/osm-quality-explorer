import type {
  GridSizeMeters,
  StudyArea,
  StudyAreaBbox,
} from "@/types/analysis";

export const PHILIPPINES_MAP_SCOPE: StudyArea = {
  id: "philippines",
  name: "Philippines",
  province: "Nationwide",
  country: "Philippines",
  center: [122.05, 12.45],
  // Includes the country's western islands, Batanes, and Tawi-Tawi.
  bbox: [116.8, 4.45, 126.75, 21.25],
};

export const PHILIPPINES_NAVIGATION_BOUNDS: StudyAreaBbox = [
  115.2, 3.2, 128.2, 22.5,
];

export const GRID_SIZE_OPTIONS = [250, 500, 1000] as const;

export const DEFAULT_GRID_SIZE = 500;

const MAX_LIVE_ANALYSIS_AREA_KM2 = 300;
const MAX_ANALYSIS_GRID_CELLS = 4_000;

export interface AnalysisExtentStatus {
  ready: boolean;
  areaKm2: number;
  estimatedGridCells: number;
}

export const createViewportStudyArea = (
  bbox: StudyAreaBbox,
): StudyArea => ({
  id: `viewport-${bbox.map((coordinate) => coordinate.toFixed(4)).join("-")}`,
  name: "Current map view",
  province: "Philippines",
  country: "Philippines",
  center: [(bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2],
  bbox,
});

export const getAnalysisExtentStatus = (
  studyArea: StudyArea,
  gridSizeMeters: GridSizeMeters,
): AnalysisExtentStatus => {
  const [west, south, east, north] = studyArea.bbox;
  const meanLatitudeRadians = (((south + north) / 2) * Math.PI) / 180;
  const widthKm = Math.max(
    0,
    (east - west) * 111.32 * Math.cos(meanLatitudeRadians),
  );
  const heightKm = Math.max(0, (north - south) * 110.57);
  const areaKm2 = widthKm * heightKm;
  const estimatedGridCells = Math.ceil(
    (areaKm2 * 1_000_000) / gridSizeMeters ** 2,
  );

  return {
    ready:
      areaKm2 > 0 &&
      areaKm2 <= MAX_LIVE_ANALYSIS_AREA_KM2 &&
      estimatedGridCells <= MAX_ANALYSIS_GRID_CELLS,
    areaKm2,
    estimatedGridCells,
  };
};

// A failed live request never silently becomes demo data. The user chooses the
// clearly labelled fallback so synthetic measurements cannot be mistaken as OSM.
export const ALLOW_DEMO_FALLBACK = true;
