import type { StudyArea } from "@/types/analysis";

export const STUDY_AREAS: readonly StudyArea[] = [
  {
    id: "palo-leyte",
    name: "Palo",
    province: "Leyte",
    country: "Philippines",
    center: [124.992, 11.158],
    // Kept intentionally compact so public Overpass requests remain manageable.
    bbox: [124.955, 11.11, 125.035, 11.2],
  },
] as const;

export const DEFAULT_STUDY_AREA = STUDY_AREAS[0];

export const GRID_SIZE_OPTIONS = [250, 500, 1000] as const;

export const DEFAULT_GRID_SIZE = 500;

// A failed live request never silently becomes demo data. The user chooses the
// clearly labelled fallback so synthetic measurements cannot be mistaken as OSM.
export const ALLOW_DEMO_FALLBACK = true;
