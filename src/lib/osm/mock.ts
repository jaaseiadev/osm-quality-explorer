import type { Feature, LineString } from "geojson";

import type {
  RoadFeatureCollection,
  RoadProperties,
  StudyArea,
} from "@/types/analysis";

const makeRoad = (
  id: number,
  coordinates: [number, number][],
  index: number,
): Feature<LineString, RoadProperties> => {
  const contributors = [91001, 91002, 91003, 91004, 91005, 91006];
  const editDates = [
    "2026-07-18T04:20:00Z",
    "2026-04-02T08:10:00Z",
    "2025-12-14T12:45:00Z",
    "2025-06-22T06:30:00Z",
    "2024-11-03T14:00:00Z",
  ];

  return {
    type: "Feature",
    id,
    geometry: { type: "LineString", coordinates },
    properties: {
      osmId: id,
      highway: index % 5 === 0 ? "primary" : index % 3 === 0 ? "secondary" : "residential",
      name: `Synthetic road ${index + 1}`,
      user: `demo_mapper_${(index % contributors.length) + 1}`,
      uid: contributors[index % contributors.length],
      timestamp: editDates[index % editDates.length],
      version: 1 + (index % 8),
      changeset: 800000 + index,
    },
  };
};

export const createDemoRoads = (studyArea: StudyArea): RoadFeatureCollection => {
  const [west, south, east, north] = studyArea.bbox;
  const width = east - west;
  const height = north - south;
  const features: Feature<LineString, RoadProperties>[] = [];

  for (let row = 1; row <= 11; row += 1) {
    const latitude = south + (height * row) / 12;
    const coordinates: [number, number][] = [];
    const startColumn = row % 4 === 0 ? 2 : 1;
    const endColumn = row % 5 === 0 ? 8 : 9;
    for (let column = startColumn; column <= endColumn; column += 1) {
      coordinates.push([west + (width * column) / 10, latitude]);
    }
    features.push(
      makeRoad(
        -(features.length + 1),
        coordinates,
        features.length,
      ),
    );
  }

  for (let column = 1; column <= 9; column += 1) {
    const longitude = west + (width * column) / 10;
    const coordinates: [number, number][] = [];
    const startRow = column % 3 === 0 ? 2 : 1;
    const endRow = column % 4 === 0 ? 10 : 11;
    for (let row = startRow; row <= endRow; row += 1) {
      coordinates.push([longitude, south + (height * row) / 12]);
    }
    features.push(
      makeRoad(
        -(features.length + 1),
        coordinates,
        features.length,
      ),
    );
  }

  features.push(
    makeRoad(
      -(features.length + 1),
      [
        [west + width * 0.08, south + height * 0.12],
        [west + width * 0.35, south + height * 0.42],
        [west + width * 0.63, south + height * 0.6],
        [west + width * 0.92, south + height * 0.88],
      ],
      features.length,
    ),
  );

  return { type: "FeatureCollection", features };
};
