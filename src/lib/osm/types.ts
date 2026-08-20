export interface OverpassGeometryPoint {
  lat: number;
  lon: number;
}

export interface OverpassWayElement {
  type: "way";
  id: number;
  geometry: OverpassGeometryPoint[];
  tags: Record<string, string>;
  user?: string;
  uid?: number;
  timestamp?: string;
  version?: number;
  changeset?: number;
}

export interface OverpassResponse {
  elements: OverpassWayElement[];
  remark?: string;
}
