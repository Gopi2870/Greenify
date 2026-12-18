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

export function buildNavigationUrl(latitude: number, longitude: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
}

export function estimateTravelMinutes(distanceMeters: number, speedKmh = 25): number {
  if (distanceMeters <= 0 || speedKmh <= 0) return 0;
  return Math.max(1, Math.round((distanceMeters / 1000 / speedKmh) * 60));
}

export interface ReportCluster<T extends GeoReportCandidate> {
  centerLat: number;
  centerLon: number;
  items: T[];
}

export function clusterReportsByRadius<T extends GeoReportCandidate>(
  reports: T[],
  radiusMeters = 250
): ReportCluster<T>[] {
  const clusters: ReportCluster<T>[] = [];
  for (const report of reports) {
    if (report.latitude === null || report.longitude === null) continue;
    const match = clusters.find(
      (c) =>
        haversineDistanceMeters(c.centerLat, c.centerLon, report.latitude!, report.longitude!) <=
        radiusMeters
    );
    if (match) {
      match.items.push(report);
    } else {
      clusters.push({
        centerLat: report.latitude,
        centerLon: report.longitude,
        items: [report],
      });
    }
  }
  return clusters;
}

export interface RegionZone extends GeoBounds {
  id: string;
  name: string;
}

export function computeRegionPollutionCounts(
  reports: Pick<GeoReportCandidate, "latitude" | "longitude">[],
  regions: RegionZone[]
): { regionId: string; regionName: string; count: number }[] {
  return regions.map((region) => ({
    regionId: region.id,
    regionName: region.name,
    count: reports.filter((r) => isWithinServiceBounds(r.latitude, r.longitude, region)).length,
  }));
}

export function filterByProximity<T extends Pick<GeoReportCandidate, "latitude" | "longitude">>(
  items: T[],
  latitude: number,
  longitude: number,
  radiusMeters = 5000
): T[] {
  return items.filter((item) => {
    if (item.latitude === null || item.longitude === null) return false;
    return haversineDistanceMeters(latitude, longitude, item.latitude, item.longitude) <= radiusMeters;
  });
}

export function sortStopsByNearest<T extends Pick<GeoReportCandidate, "latitude" | "longitude">>(
  originLat: number,
  originLon: number,
  stops: T[]
): T[] {
  return [...stops]
    .filter((s) => s.latitude !== null && s.longitude !== null)
    .sort((a, b) => {
      const dA = haversineDistanceMeters(originLat, originLon, a.latitude!, a.longitude!);
      const dB = haversineDistanceMeters(originLat, originLon, b.latitude!, b.longitude!);
      return dA - dB;
    });
}

export function findNearestReport<T extends Pick<GeoReportCandidate, "latitude" | "longitude">>(
  latitude: number,
  longitude: number,
  reports: T[]
): T | null {
  const sorted = sortStopsByNearest(latitude, longitude, reports);
  return sorted[0] ?? null;
}

export function computeCleanupCoverage(
  reports: Pick<GeoReportCandidate, "latitude" | "longitude" | "status">[],
  regions: RegionZone[]
): { regionId: string; regionName: string; total: number; cleaned: number; coveragePercent: number }[] {
  return regions.map((region) => {
    const inRegion = reports.filter((r) => isWithinServiceBounds(r.latitude, r.longitude, region));
    const total = inRegion.length;
    const cleaned = inRegion.filter((r) => r.status === "cleaned" || r.status === "verified").length;
    return {
      regionId: region.id,
      regionName: region.name,
      total,
      cleaned,
      coveragePercent: total === 0 ? 100 : Math.round((cleaned / total) * 100),
    };
  });
}

export function isGpsAccuracyAcceptable(accuracyMeters: number | null | undefined, maxMeters = 100): boolean {
  if (typeof accuracyMeters !== "number" || Number.isNaN(accuracyMeters) || accuracyMeters <= 0) {
    return false;
  }
  return accuracyMeters <= maxMeters;
}
