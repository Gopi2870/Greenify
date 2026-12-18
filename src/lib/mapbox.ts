export const DEFAULT_MAP_CENTER: [number, number] = [73.1812, 22.3072];
export const DEFAULT_MAP_ZOOM = 12;
export const DEFAULT_MAP_STYLE = "mapbox://styles/mapbox/streets-v12";

export function getMapboxToken(): string | null {
  const token = import.meta.env.VITE_MAPBOX_TOKEN;
  return typeof token === "string" && token.trim().length > 0 ? token.trim() : null;
}

export function isMapboxConfigured(): boolean {
  return getMapboxToken() !== null;
}

export interface MapPointReport {
  id: string;
  title: string;
  category: string;
  status: string;
  latitude: number | null;
  longitude: number | null;
}

export function toGeoJsonFeatureCollection(reports: MapPointReport[]) {
  return {
    type: "FeatureCollection" as const,
    features: reports
      .filter((r): r is MapPointReport & { latitude: number; longitude: number } =>
        r.latitude !== null && r.longitude !== null
      )
      .map((r) => ({
        type: "Feature" as const,
        geometry: {
          type: "Point" as const,
          coordinates: [r.longitude, r.latitude] as [number, number],
        },
        properties: {
          id: r.id,
          title: r.title,
          category: r.category,
          status: r.status,
        },
      })),
  };
}
