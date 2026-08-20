import { bbox as calculateBbox, distance, point } from "@turf/turf";
import type { Feature, LineString, Point, Position } from "geojson";

import type {
  GridMetrics,
  IntersectionCollection,
  IntersectionProperties,
  RoadFeatureCollection,
  RoadProperties,
  SpatialGrid,
} from "@/types/analysis";

type Coordinate = [longitude: number, latitude: number];
type Bounds = [west: number, south: number, east: number, north: number];

interface PreparedRoad {
  feature: Feature<LineString, RoadProperties>;
  bounds: Bounds;
}

interface JunctionCandidate {
  coordinate: Coordinate;
  roadIds: Set<number>;
}

export interface MetricCalculationResult {
  metrics: GridMetrics[];
  intersections: IntersectionCollection;
}

const asBounds = (value: number[]): Bounds => [
  value[0],
  value[1],
  value[2],
  value[3],
];

const asCoordinate = (position: Position): Coordinate => [
  position[0],
  position[1],
];

const boundsOverlap = (left: Bounds, right: Bounds): boolean =>
  left[0] <= right[2] &&
  left[2] >= right[0] &&
  left[1] <= right[3] &&
  left[3] >= right[1];

// Liang–Barsky clipping is used because every generated grid cell is an
// axis-aligned rectangle. It measures only the portion of each road segment
// inside the cell without creating large numbers of temporary Turf features.
const clipSegmentToBounds = (
  start: Coordinate,
  end: Coordinate,
  bounds: Bounds,
): [Coordinate, Coordinate] | null => {
  const [west, south, east, north] = bounds;
  const deltaX = end[0] - start[0];
  const deltaY = end[1] - start[1];
  const p = [-deltaX, deltaX, -deltaY, deltaY];
  const q = [
    start[0] - west,
    east - start[0],
    start[1] - south,
    north - start[1],
  ];

  let startRatio = 0;
  let endRatio = 1;

  for (let index = 0; index < p.length; index += 1) {
    if (p[index] === 0) {
      if (q[index] < 0) return null;
      continue;
    }

    const ratio = q[index] / p[index];
    if (p[index] < 0) startRatio = Math.max(startRatio, ratio);
    else endRatio = Math.min(endRatio, ratio);

    if (startRatio > endRatio) return null;
  }

  return [
    [start[0] + startRatio * deltaX, start[1] + startRatio * deltaY],
    [start[0] + endRatio * deltaX, start[1] + endRatio * deltaY],
  ];
};

const clippedRoadLength = (
  road: Feature<LineString, RoadProperties>,
  bounds: Bounds,
): number => {
  let lengthKm = 0;
  const coordinates = road.geometry.coordinates;

  for (let index = 0; index < coordinates.length - 1; index += 1) {
    const clipped = clipSegmentToBounds(
      asCoordinate(coordinates[index]),
      asCoordinate(coordinates[index + 1]),
      bounds,
    );

    if (clipped) {
      lengthKm += distance(point(clipped[0]), point(clipped[1]), {
        units: "kilometers",
      });
    }
  }

  return lengthKm;
};

const coordinateKey = ([longitude, latitude]: Coordinate): string =>
  `${longitude.toFixed(6)},${latitude.toFixed(6)}`;

const deriveIntersections = (
  roads: RoadFeatureCollection,
): IntersectionCollection => {
  const junctions = new Map<string, JunctionCandidate>();

  for (const road of roads.features) {
    // Deduplicate repeated vertices within one way before counting distinct ways.
    const uniqueRoadVertices = new Map<string, Coordinate>();
    for (const position of road.geometry.coordinates) {
      const coordinate = asCoordinate(position);
      uniqueRoadVertices.set(coordinateKey(coordinate), coordinate);
    }

    for (const [key, coordinate] of uniqueRoadVertices) {
      const candidate = junctions.get(key) ?? {
        coordinate,
        roadIds: new Set<number>(),
      };
      candidate.roadIds.add(road.properties.osmId);
      junctions.set(key, candidate);
    }
  }

  // OSM intersections are normally represented by a shared node. This MVP
  // therefore counts coordinates shared by distinct returned ways. It avoids
  // double-counting multi-way junctions but does not infer grade separation,
  // crossing ways without a shared node, or junctions contained in one way.
  const features: Feature<Point, IntersectionProperties>[] = [...junctions.values()]
    .filter((candidate) => candidate.roadIds.size >= 2)
    .map((candidate) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: candidate.coordinate },
      properties: { roadCount: candidate.roadIds.size },
    }));

  return { type: "FeatureCollection", features };
};

const coordinateInsideBounds = (
  coordinate: Position,
  [west, south, east, north]: Bounds,
): boolean =>
  coordinate[0] >= west &&
  coordinate[0] <= east &&
  coordinate[1] >= south &&
  coordinate[1] <= north;

export const calculateGridMetrics = (
  grid: SpatialGrid,
  roads: RoadFeatureCollection,
  analyzedAt: Date,
): MetricCalculationResult => {
  const preparedRoads: PreparedRoad[] = roads.features.map((feature) => ({
    feature,
    bounds: asBounds(calculateBbox(feature)),
  }));
  const derivedIntersections = deriveIntersections(roads);
  const intersectionCounts = new Map<string, number>();
  const assignedIntersectionFeatures: IntersectionCollection["features"] = [];

  // Assign each junction to the first matching cell so a point on a grid
  // boundary is never counted in two adjacent cells.
  for (const intersection of derivedIntersections.features) {
    for (const cell of grid.features) {
      const cellBounds = asBounds(calculateBbox(cell));
      if (coordinateInsideBounds(intersection.geometry.coordinates, cellBounds)) {
        const gridId = cell.properties.gridId;
        intersectionCounts.set(gridId, (intersectionCounts.get(gridId) ?? 0) + 1);
        assignedIntersectionFeatures.push(intersection);
        break;
      }
    }
  }

  const analysisTime = analyzedAt.getTime();
  const metrics = grid.features.map((cell): GridMetrics => {
    const bounds = asBounds(calculateBbox(cell));
    const contributors = new Set<number>();
    const timestamps: number[] = [];
    let roadLengthKm = 0;
    let roadSegmentCount = 0;

    for (const preparedRoad of preparedRoads) {
      if (!boundsOverlap(bounds, preparedRoad.bounds)) continue;

      const lengthInsideCell = clippedRoadLength(preparedRoad.feature, bounds);
      if (lengthInsideCell <= 0.000001) continue;

      roadLengthKm += lengthInsideCell;
      roadSegmentCount += 1;

      const { uid, timestamp } = preparedRoad.feature.properties;
      if (uid !== null) contributors.add(uid);

      const parsedTimestamp = timestamp ? Date.parse(timestamp) : Number.NaN;
      if (Number.isFinite(parsedTimestamp)) timestamps.push(parsedTimestamp);
    }

    // Metadata on `out meta` ways describes only the latest object versions.
    // These contributor and recency values are not complete edit histories.
    const averageDaysSinceEdit = timestamps.length
      ? timestamps.reduce(
          (sum, timestamp) =>
            sum + Math.max(0, analysisTime - timestamp) / 86_400_000,
          0,
        ) / timestamps.length
      : null;
    const mostRecentEdit = timestamps.length
      ? new Date(Math.max(...timestamps)).toISOString()
      : null;
    const intersectionCount = intersectionCounts.get(cell.properties.gridId) ?? 0;

    return {
      ...cell.properties,
      roadLengthKm,
      roadDensity: roadLengthKm / cell.properties.cellAreaKm2,
      roadSegmentCount,
      intersectionCount,
      intersectionDensity: intersectionCount / cell.properties.cellAreaKm2,
      contributorCount: contributors.size,
      averageDaysSinceEdit,
      mostRecentEdit,
      qualityScore: 0,
    };
  });

  return {
    metrics,
    intersections: {
      type: "FeatureCollection",
      features: assignedIntersectionFeatures,
    },
  };
};
