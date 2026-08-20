import type { Feature, LineString } from "geojson";

import type { OverpassResponse, OverpassWayElement } from "@/lib/osm/types";
import type { RoadFeatureCollection, RoadProperties } from "@/types/analysis";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const optionalString = (value: unknown): string | undefined =>
  typeof value === "string" ? value : undefined;

const optionalNumber = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isFinite(value) ? value : undefined;

const parseTags = (value: unknown): Record<string, string> => {
  if (!isRecord(value)) return {};

  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  );
};

const parseWay = (value: unknown): OverpassWayElement | null => {
  if (!isRecord(value) || value.type !== "way") return null;

  const id = optionalNumber(value.id);
  if (id === undefined || !Array.isArray(value.geometry)) return null;

  const geometry = value.geometry.flatMap((coordinate) => {
    if (!isRecord(coordinate)) return [];
    const lat = optionalNumber(coordinate.lat);
    const lon = optionalNumber(coordinate.lon);
    return lat === undefined || lon === undefined ? [] : [{ lat, lon }];
  });

  if (geometry.length < 2) return null;

  return {
    type: "way",
    id,
    geometry,
    tags: parseTags(value.tags),
    user: optionalString(value.user),
    uid: optionalNumber(value.uid),
    timestamp: optionalString(value.timestamp),
    version: optionalNumber(value.version),
    changeset: optionalNumber(value.changeset),
  };
};

const parseResponse = (payload: unknown): OverpassResponse => {
  if (!isRecord(payload) || !Array.isArray(payload.elements)) {
    throw new Error("Overpass returned an unexpected response shape.");
  }

  const elements = payload.elements.flatMap((element) => {
    const parsed = parseWay(element);
    return parsed ? [parsed] : [];
  });

  return {
    elements,
    remark: optionalString(payload.remark),
  };
};

export const parseOverpassRoads = (payload: unknown): RoadFeatureCollection => {
  const response = parseResponse(payload);

  if (response.remark && response.elements.length === 0) {
    throw new Error(`Overpass could not complete the query: ${response.remark}`);
  }

  const features: Feature<LineString, RoadProperties>[] = response.elements
    .filter((way) => Boolean(way.tags.highway))
    .map((way) => ({
      type: "Feature",
      id: way.id,
      geometry: {
        type: "LineString",
        coordinates: way.geometry.map(({ lon, lat }) => [lon, lat]),
      },
      properties: {
        osmId: way.id,
        highway: way.tags.highway,
        name: way.tags.name ?? null,
        user: way.user ?? null,
        uid: way.uid ?? null,
        timestamp: way.timestamp ?? null,
        version: way.version ?? null,
        changeset: way.changeset ?? null,
      },
    }));

  return { type: "FeatureCollection", features };
};
