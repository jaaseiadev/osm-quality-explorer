# OSM Quality Explorer

OSM Quality Explorer is a map-first research MVP for examining spatial variation in the intrinsic characteristics of OpenStreetMap road-network data across the Philippines. The interactive basemap covers the full country. After the user pans and zooms to a manageable city- or municipality-scale viewport, the app retrieves current OSM highway ways for that visible extent, divides it into square cells, extracts road-network indicators, and presents an experimental area-relative Quality Proxy.

The score is exploratory. It is **not** a scientifically validated measure of map completeness.

## Research Question

Can intrinsic characteristics of OpenStreetMap road-network data help identify spatial areas with potentially unusual or incomplete mapping characteristics without relying on an authoritative reference map?

## MVP Features

- Full-viewport MapLibre map using standard OpenStreetMap raster tiles and fitted to the entire Philippines
- Free nationwide pan-and-zoom navigation with a one-click return to the national view
- Viewport-based study areas that can be selected anywhere in the country instead of a locked location
- Analysis readiness limits that protect the browser and public Overpass service from country-sized requests
- Explicit user-triggered Overpass API request for `highway=*` ways and current metadata
- 250 m, 500 m, and 1,000 m square-grid resolutions generated with Turf.js
- Grid-cell road length, road density, road-way count, shared-node intersections, represented contributors, and latest-version edit recency
- Area-relative experimental score with centralized, documented weights
- Choropleth switching for Quality Proxy and each intrinsic metric
- Independent grid and road visibility controls
- Cell hover highlighting and a compact selected-cell inspector
- Overall analysis statistics and a research-methodology panel
- Timeout, HTTP, empty-result, loading, retry, and error states
- An explicit, clearly labelled **DEMO DATA** fallback when public Overpass is unavailable

## Architecture

The client-side processing pipeline intentionally keeps data acquisition, feature extraction, spatial measurement, scoring, and presentation separate:

```text
RAW OSM DATA
      ↓
FEATURE EXTRACTION
      ↓
GRID METRICS
      ↓
NORMALIZATION
      ↓
EXPERIMENTAL SCORE
      ↓
MAP VISUALIZATION
```

The principal modules are:

```text
src/
├── app/                     Next.js route, metadata, and global styles
├── components/
│   ├── map/MapView.tsx      Client-only MapLibre lifecycle and layers
│   └── sidebar/             Analysis controls, legend, and inspector
├── hooks/useOSMAnalysis.ts  Fetch/calculate state orchestration
├── lib/
│   ├── config/              Study-area, metric, color, and score config
│   ├── osm/                 Overpass request, validation, parser, demo data
│   └── spatial/             Grid, clipped metrics, normalization, scoring
└── types/analysis.ts        Shared analysis and GeoJSON data contracts
```

MapLibre is loaded only inside a client effect. Spatial-analysis functions do not depend on React, which keeps the code suitable for later migration to a Web Worker or a Python analysis service.

## Metrics

### Total road length

The geodesic length of road segments clipped to a grid cell, in kilometres. An axis-aligned segment-clipping algorithm prevents a complete way from being attributed to every cell that it touches.

### Road density

Total clipped road length divided by the Turf-calculated cell area, expressed as kilometres of road per square kilometre.

### Road segment count

The number of returned OSM way features with a measurable portion inside the cell. It is a feature count, not a count of every coordinate-to-coordinate segment.

### Intersection count

An MVP estimate based on coordinates shared by two or more distinct returned ways. Shared junctions are deduplicated and assigned to only one cell. This misses junctions contained entirely within one way and intentionally does not infer intersections where ways cross without sharing an OSM node.

### Contributor count

The number of unique OSM user IDs represented by the current returned road objects touching a cell. This is not the complete historical contributor count for those objects.

### Edit recency

The average number of days since the latest-version timestamp of represented ways, plus the most recent timestamp in the cell. Current object metadata is not a complete editing-history analysis.

### Quality Proxy

Road density, intersection density, contributor count, and edit recency are min–max normalized across the current study area and combined with weights defined in `src/lib/config/metrics.ts`. The result is clamped by construction to an approximate 0–100 display range.

The heuristic supports visualization and architecture testing only. A high or low score must not be interpreted as proven completeness or incompleteness.

## Running Locally

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Next.js. Pan anywhere in the Philippines and zoom to city or municipal scale. When the current view is marked ready, select a resolution and choose **Analyze current view**. A public Overpass request is made only at that point; moving the map never triggers a query.

For validation:

```bash
npm run lint
npm run build
```

## Demo Fallback

If a live request fails, the interface explains the error and offers a synthetic development dataset for the same selected viewport. Demo results are labelled in the header, status panel, and statistics bar. They exercise the same grid, metric, score, and rendering pipeline but must not be presented as real OSM measurements.

## Limitations

- Public Overpass instances may be slow, rate-limited, unavailable, or unable to finish a query within the configured timeout.
- Nationwide coverage describes map navigation, not a single countrywide calculation. Live analysis remains intentionally bounded to the selected local viewport.
- `out meta` describes current OSM object versions; latest-edit timestamps are not full OSM histories.
- Contributor counts include only users represented by the returned current road ways and are historically incomplete.
- Road density does not inherently indicate completeness. Sparse rural networks and dense urban networks may both be appropriate.
- Rural and urban cells naturally have different road structures, making direct area-relative comparisons context-sensitive.
- The heuristic score is not scientifically validated and does not establish actual completeness, reliability, or positional accuracy.
- Grid resolution and alignment affect values and spatial patterns.
- OSM tagging practices and way-splitting conventions can influence measurements.
- Shared-coordinate intersection estimation does not reconstruct a topology-aware, grade-separated transport network.
- All calculations currently run in the browser, so the app caps viewport area and estimated grid-cell count before enabling analysis.

## Future Thesis Development

The long-term research system may introduce:

- Historical OSM extracts and richer object-history or contributor features
- A Python analysis service using GeoPandas
- Feature engineering and preprocessing pipelines
- scikit-learn clustering with K-Means or DBSCAN
- Anomaly detection with Isolation Forest or Local Outlier Factor
- Sensitivity analysis across grid scales and urban/rural strata
- External validation against authoritative data or carefully designed field studies

Clustering and anomaly-detection methods can help identify cells with unusual intrinsic characteristics. They do not automatically measure completeness and will require methodological evaluation.
