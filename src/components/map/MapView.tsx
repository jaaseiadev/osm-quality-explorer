"use client";

import { useEffect, useRef, useState } from "react";
import type { DataDrivenPropertyValueSpecification } from "@maplibre/maplibre-gl-style-spec";
import type {
  GeoJSONSource,
  Map as MapLibreMap,
  MapLayerMouseEvent,
  StyleSpecification,
} from "maplibre-gl";

import { QUALITY_COLORS, SEQUENTIAL_COLORS } from "@/lib/config/metrics";
import {
  createViewportStudyArea,
  PHILIPPINES_NAVIGATION_BOUNDS,
} from "@/lib/config/studyAreas";
import type {
  AnalysisGrid,
  GridMetrics,
  MetricKey,
  RoadFeatureCollection,
  StudyArea,
} from "@/types/analysis";

const BASEMAP_STYLE = {
  version: 8,
  sources: {
    openstreetmap: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      maxzoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    },
  },
  layers: [
    {
      id: "openstreetmap-basemap",
      type: "raster",
      source: "openstreetmap",
      minzoom: 0,
      maxzoom: 20,
    },
  ],
} satisfies StyleSpecification;

const EMPTY_GRID: AnalysisGrid = {
  type: "FeatureCollection",
  features: [],
};

const EMPTY_ROADS: RoadFeatureCollection = {
  type: "FeatureCollection",
  features: [],
};

const EMPTY_AREA = {
  type: "FeatureCollection" as const,
  features: [],
};

interface MapViewProps {
  mapScope: StudyArea;
  analysisArea: StudyArea | null;
  grid: AnalysisGrid | null;
  roads: RoadFeatureCollection | null;
  selectedMetric: MetricKey;
  showGrid: boolean;
  showRoads: boolean;
  selectedGridId: string | null;
  onCellSelect: (cell: GridMetrics | null) => void;
  onViewportChange: (studyArea: StudyArea) => void;
}

const getMetricRange = (
  grid: AnalysisGrid,
  metric: MetricKey,
): [number, number] => {
  const values = grid.features.flatMap((feature) => {
    const value = feature.properties[metric];
    return typeof value === "number" && Number.isFinite(value) ? [value] : [];
  });

  if (values.length === 0) return [0, 1];
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  return minimum === maximum ? [minimum, minimum + 1] : [minimum, maximum];
};

const createMetricExpression = (
  grid: AnalysisGrid,
  metric: MetricKey,
): DataDrivenPropertyValueSpecification<string> => {
  if (metric === "qualityScore") {
    return [
      "step",
      ["coalesce", ["get", metric], 0],
      QUALITY_COLORS[0],
      20,
      QUALITY_COLORS[1],
      40,
      QUALITY_COLORS[2],
      60,
      QUALITY_COLORS[3],
      80,
      QUALITY_COLORS[4],
    ] as DataDrivenPropertyValueSpecification<string>;
  }

  const [minimum, maximum] = getMetricRange(grid, metric);
  const interval = (maximum - minimum) / (SEQUENTIAL_COLORS.length - 1);
  const expression: unknown[] = [
    "interpolate",
    ["linear"],
    ["coalesce", ["get", metric], minimum],
  ];
  SEQUENTIAL_COLORS.forEach((color, index) => {
    expression.push(minimum + interval * index, color);
  });
  return expression as DataDrivenPropertyValueSpecification<string>;
};

const studyAreaPolygon = (studyArea: StudyArea) => {
  const [west, south, east, north] = studyArea.bbox;
  return {
    type: "Feature" as const,
    properties: {},
    geometry: {
      type: "Polygon" as const,
      coordinates: [
        [
          [west, south],
          [east, south],
          [east, north],
          [west, north],
          [west, south],
        ],
      ],
    },
  };
};

export function MapView({
  mapScope,
  analysisArea,
  grid,
  roads,
  selectedMetric,
  showGrid,
  showRoads,
  selectedGridId,
  onCellSelect,
  onViewportChange,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const gridRef = useRef<AnalysisGrid>(grid ?? EMPTY_GRID);
  const roadsRef = useRef<RoadFeatureCollection>(roads ?? EMPTY_ROADS);
  const onCellSelectRef = useRef(onCellSelect);
  const onViewportChangeRef = useRef(onViewportChange);
  const analysisAreaRef = useRef(analysisArea);
  const selectedMetricRef = useRef(selectedMetric);
  const selectedGridIdRef = useRef(selectedGridId);
  const showGridRef = useRef(showGrid);
  const showRoadsRef = useRef(showRoads);
  const [isReady, setIsReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    onCellSelectRef.current = onCellSelect;
  }, [onCellSelect]);

  useEffect(() => {
    onViewportChangeRef.current = onViewportChange;
  }, [onViewportChange]);

  useEffect(() => {
    analysisAreaRef.current = analysisArea;
    const source = mapRef.current?.getSource("analysis-area") as
      | GeoJSONSource
      | undefined;
    source?.setData(
      analysisArea ? studyAreaPolygon(analysisArea) : EMPTY_AREA,
    );
  }, [analysisArea]);

  useEffect(() => {
    gridRef.current = grid ?? EMPTY_GRID;
    const source = mapRef.current?.getSource("analysis-grid") as
      | GeoJSONSource
      | undefined;
    source?.setData(gridRef.current);
  }, [grid]);

  useEffect(() => {
    roadsRef.current = roads ?? EMPTY_ROADS;
    const source = mapRef.current?.getSource("osm-roads") as
      | GeoJSONSource
      | undefined;
    source?.setData(roadsRef.current);
  }, [roads]);

  useEffect(() => {
    selectedMetricRef.current = selectedMetric;
    const map = mapRef.current;
    if (!map?.getLayer("grid-fill")) return;
    map.setPaintProperty(
      "grid-fill",
      "fill-color",
      createMetricExpression(gridRef.current, selectedMetric),
    );
  }, [grid, selectedMetric]);

  useEffect(() => {
    showGridRef.current = showGrid;
    showRoadsRef.current = showRoads;
    const map = mapRef.current;
    if (map?.getLayer("grid-fill")) {
      const visibility = showGrid ? "visible" : "none";
      map.setLayoutProperty("grid-fill", "visibility", visibility);
      map.setLayoutProperty("grid-outline", "visibility", visibility);
    }
    if (map?.getLayer("osm-roads-line")) {
      map.setLayoutProperty(
        "osm-roads-line",
        "visibility",
        showRoads ? "visible" : "none",
      );
    }
  }, [showGrid, showRoads]);

  useEffect(() => {
    selectedGridIdRef.current = selectedGridId;
    const map = mapRef.current;
    if (!map?.getLayer("grid-selected")) return;
    map.setFilter("grid-selected", [
      "==",
      ["get", "gridId"],
      selectedGridId ?? "",
    ]);
  }, [selectedGridId]);

  useEffect(() => {
    if (!containerRef.current) return;

    let disposed = false;
    let map: MapLibreMap | null = null;
    let resizeObserver: ResizeObserver | null = null;
    setIsReady(false);
    setMapError(null);

    void import("maplibre-gl")
      .then((maplibregl) => {
        if (disposed || !containerRef.current) return;

        map = new maplibregl.Map({
          container: containerRef.current,
          style: BASEMAP_STYLE,
          center: mapScope.center,
          zoom: 4.5,
          minZoom: 3.5,
          maxZoom: 18,
          maxBounds: [
            [
              PHILIPPINES_NAVIGATION_BOUNDS[0],
              PHILIPPINES_NAVIGATION_BOUNDS[1],
            ],
            [
              PHILIPPINES_NAVIGATION_BOUNDS[2],
              PHILIPPINES_NAVIGATION_BOUNDS[3],
            ],
          ],
          attributionControl: false,
        });
        mapRef.current = map;
        resizeObserver = new ResizeObserver(() => map?.resize());
        resizeObserver.observe(containerRef.current);
        map.addControl(
          new maplibregl.NavigationControl({ showCompass: true }),
          "top-right",
        );
        map.addControl(
          new maplibregl.ScaleControl({ unit: "metric", maxWidth: 120 }),
          "bottom-right",
        );
        map.addControl(
          new maplibregl.AttributionControl({ compact: true }),
          "bottom-right",
        );

        map.on("error", (event) => {
          if (!map?.isStyleLoaded()) {
            setMapError(event.error?.message ?? "The basemap could not be loaded.");
          }
        });

        map.on("load", () => {
          if (!map || disposed) return;

          map.addSource("analysis-area", {
            type: "geojson",
            data: analysisAreaRef.current
              ? studyAreaPolygon(analysisAreaRef.current)
              : EMPTY_AREA,
          });
          map.addSource("analysis-grid", {
            type: "geojson",
            data: gridRef.current,
            generateId: true,
          });
          map.addSource("osm-roads", {
            type: "geojson",
            data: roadsRef.current,
          });
          map.addLayer({
            id: "analysis-area-outline",
            type: "line",
            source: "analysis-area",
            paint: {
              "line-color": "#173f47",
              "line-width": 1.5,
              "line-dasharray": [4, 3],
              "line-opacity": 0.75,
            },
          });
          map.addLayer({
            id: "grid-fill",
            type: "fill",
            source: "analysis-grid",
            layout: { visibility: showGridRef.current ? "visible" : "none" },
            paint: {
              "fill-color": createMetricExpression(
                gridRef.current,
                selectedMetricRef.current,
              ),
              "fill-opacity": 0.68,
            },
          });
          map.addLayer({
            id: "grid-outline",
            type: "line",
            source: "analysis-grid",
            layout: { visibility: showGridRef.current ? "visible" : "none" },
            paint: {
              "line-color": "rgba(20, 49, 54, 0.42)",
              "line-width": 0.55,
            },
          });
          map.addLayer({
            id: "osm-roads-line",
            type: "line",
            source: "osm-roads",
            layout: {
              visibility: showRoadsRef.current ? "visible" : "none",
              "line-cap": "round",
              "line-join": "round",
            },
            paint: {
              "line-color": "#263d43",
              "line-opacity": 0.62,
              "line-width": [
                "interpolate",
                ["linear"],
                ["zoom"],
                10,
                0.4,
                15,
                1.7,
              ],
            },
          });
          map.addLayer({
            id: "grid-hover",
            type: "line",
            source: "analysis-grid",
            filter: ["==", ["get", "gridId"], ""],
            paint: { "line-color": "#ffffff", "line-width": 2.4 },
          });
          map.addLayer({
            id: "grid-selected",
            type: "line",
            source: "analysis-grid",
            filter: [
              "==",
              ["get", "gridId"],
              selectedGridIdRef.current ?? "",
            ],
            paint: { "line-color": "#0b2b32", "line-width": 3 },
          });

          const handleMove = (event: MapLayerMouseEvent) => {
            if (!map) return;
            map.getCanvas().style.cursor = "pointer";
            const gridId = event.features?.[0]?.properties?.gridId;
            map.setFilter("grid-hover", [
              "==",
              ["get", "gridId"],
              typeof gridId === "string" ? gridId : "",
            ]);
          };
          const handleLeave = () => {
            if (!map) return;
            map.getCanvas().style.cursor = "";
            map.setFilter("grid-hover", ["==", ["get", "gridId"], ""]);
          };
          const handleClick = (event: MapLayerMouseEvent) => {
            const gridId = event.features?.[0]?.properties?.gridId;
            const selectedCell = gridRef.current.features.find(
              (feature) => feature.properties.gridId === gridId,
            );
            onCellSelectRef.current(selectedCell?.properties ?? null);
          };

          map.on("mousemove", "grid-fill", handleMove);
          map.on("mouseleave", "grid-fill", handleLeave);
          map.on("click", "grid-fill", handleClick);

          const reportViewport = () => {
            if (!map) return;
            const bounds = map.getBounds();
            const [scopeWest, scopeSouth, scopeEast, scopeNorth] = mapScope.bbox;
            const viewportBbox: StudyArea["bbox"] = [
              Math.max(scopeWest, bounds.getWest()),
              Math.max(scopeSouth, bounds.getSouth()),
              Math.min(scopeEast, bounds.getEast()),
              Math.min(scopeNorth, bounds.getNorth()),
            ];

            if (
              viewportBbox[0] < viewportBbox[2] &&
              viewportBbox[1] < viewportBbox[3]
            ) {
              onViewportChangeRef.current(
                createViewportStudyArea(viewportBbox),
              );
            }
          };

          map.on("moveend", reportViewport);
          map.fitBounds(
            [
              [mapScope.bbox[0], mapScope.bbox[1]],
              [mapScope.bbox[2], mapScope.bbox[3]],
            ],
            { padding: 28, duration: 0 },
          );
          reportViewport();
          setMapError(null);
          setIsReady(true);
        });
      })
      .catch(() => {
        if (!disposed) setMapError("The interactive map could not be initialized.");
      });

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      map?.remove();
      mapRef.current = null;
    };
  }, [mapScope]);

  const showPhilippines = () => {
    mapRef.current?.fitBounds(
      [
        [mapScope.bbox[0], mapScope.bbox[1]],
        [mapScope.bbox[2], mapScope.bbox[3]],
      ],
      { padding: 28, duration: 700 },
    );
  };

  return (
    <div className="relative h-full min-h-0 w-full bg-[#dfe5e2]">
      <div
        ref={containerRef}
        className="absolute inset-0"
        role="region"
        aria-label="Interactive OpenStreetMap of the Philippines"
      />
      {isReady ? (
        <button
          type="button"
          onClick={showPhilippines}
          className="absolute bottom-4 left-4 border border-[#bfc9c6] bg-[#fffef9]/95 px-3 py-2 text-[10px] font-bold tracking-[0.1em] text-[#31545a] uppercase shadow-sm transition-colors hover:bg-white"
        >
          View all Philippines
        </button>
      ) : null}
      {!isReady && !mapError ? (
        <div className="absolute inset-0 grid place-items-center bg-[#edf0ed] text-xs font-semibold tracking-[0.18em] text-[#537077] uppercase">
          Preparing map…
        </div>
      ) : null}
      {mapError ? (
        <div className="absolute top-1/2 left-1/2 w-[min(90%,360px)] -translate-x-1/2 -translate-y-1/2 border border-[#cbaaa0] bg-[#fffaf5] p-5 text-center shadow-sm">
          <p className="text-sm font-semibold text-[#713d35]">Basemap unavailable</p>
          <p className="mt-1 text-xs leading-5 text-[#795d57]">{mapError}</p>
        </div>
      ) : null}
    </div>
  );
}
