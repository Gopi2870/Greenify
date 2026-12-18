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
