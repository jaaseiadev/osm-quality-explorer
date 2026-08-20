import { parseOverpassRoads } from "@/lib/osm/parser";
import type { RoadFeatureCollection, StudyArea } from "@/types/analysis";

const OVERPASS_ENDPOINT = "https://overpass-api.de/api/interpreter";
const CLIENT_TIMEOUT_MS = 45_000;

export class EmptyOverpassResultError extends Error {
  constructor() {
    super("No highway ways were returned for this study area.");
    this.name = "EmptyOverpassResultError";
  }
}

const createRoadQuery = ({ bbox }: StudyArea): string => {
  const [west, south, east, north] = bbox;

  return `[out:json][timeout:30];
(
  way["highway"](${south},${west},${north},${east});
);
out meta geom;`;
};

export const fetchOSMRoads = async (
  studyArea: StudyArea,
  externalSignal?: AbortSignal,
): Promise<RoadFeatureCollection> => {
  const timeoutController = new AbortController();
  const timeout = window.setTimeout(
    () => timeoutController.abort("Overpass request timed out."),
    CLIENT_TIMEOUT_MS,
  );

  const abortFromExternalSignal = () => timeoutController.abort();
  externalSignal?.addEventListener("abort", abortFromExternalSignal, {
    once: true,
  });

  try {
    const response = await fetch(OVERPASS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      },
      body: new URLSearchParams({ data: createRoadQuery(studyArea) }),
      signal: timeoutController.signal,
    });

    if (!response.ok) {
      throw new Error(
        `Overpass request failed (${response.status} ${response.statusText}).`,
      );
    }

    const payload: unknown = await response.json();
    const roads = parseOverpassRoads(payload);

    if (roads.features.length === 0) throw new EmptyOverpassResultError();
    return roads;
  } catch (error) {
    if (timeoutController.signal.aborted && !externalSignal?.aborted) {
      throw new Error(
        "The Overpass request timed out. The public service may be busy.",
      );
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
    externalSignal?.removeEventListener("abort", abortFromExternalSignal);
  }
};
