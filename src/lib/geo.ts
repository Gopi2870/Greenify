const EARTH_RADIUS_METERS = 6_371_000;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function haversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

export interface GeoReportCandidate {
  id: string;
  category: string;
  latitude: number | null;
  longitude: number | null;
  status: string;
}

export function findPotentialDuplicates<T extends GeoReportCandidate>(
  target: { latitude: number; longitude: number; category: string },
  existing: T[],
  radiusMeters = 100
): T[] {
  return existing.filter((item) => {
    if (item.latitude === null || item.longitude === null) return false;
    if (item.status === "cancelled" || item.status === "rejected" || item.status === "verified") {
      return false;
    }
    if (item.category !== target.category) return false;
    return haversineDistanceMeters(target.latitude, target.longitude, item.latitude, item.longitude) <= radiusMeters;
  });
}

export interface GeoBounds {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
}

export function isWithinServiceBounds(
  latitude: number | null,
  longitude: number | null,
  bounds: GeoBounds
): boolean {
  if (latitude === null || longitude === null) return false;
  return (
    latitude >= bounds.minLat &&
    latitude <= bounds.maxLat &&
    longitude >= bounds.minLon &&
    longitude <= bounds.maxLon
  );
}
