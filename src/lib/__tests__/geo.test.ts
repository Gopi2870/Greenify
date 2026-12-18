import { describe, expect, it } from "vitest";
import { findPotentialDuplicates, haversineDistanceMeters, isGpsAccuracyAcceptable, isWithinServiceBounds } from "../geo";

describe("geo duplicate detection", () => {
  it("computes haversine distance accurately", () => {
    const dist = haversineDistanceMeters(22.3072, 73.1812, 22.3072, 73.1812);
    expect(dist).toBe(0);
  });

  it("detects nearby active reports of the same category", () => {
    const existing = [
      { id: "1", category: "plastic", latitude: 22.3073, longitude: 73.1813, status: "submitted" },
      { id: "2", category: "organic", latitude: 22.3073, longitude: 73.1813, status: "submitted" },
      { id: "3", category: "plastic", latitude: 22.3073, longitude: 73.1813, status: "verified" },
    ];
    const matches = findPotentialDuplicates(
      { latitude: 22.3072, longitude: 73.1812, category: "plastic" },
      existing,
      100
    );
    expect(matches.map((m) => m.id)).toEqual(["1"]);
  });

  it("validates coordinates against service bounds", () => {
    const bounds = { minLat: 22.2, maxLat: 22.4, minLon: 73.1, maxLon: 73.3 };
    expect(isWithinServiceBounds(22.3072, 73.1812, bounds)).toBe(true);
    expect(isWithinServiceBounds(23.0, 73.1812, bounds)).toBe(false);
    expect(isWithinServiceBounds(null, 73.1812, bounds)).toBe(false);
  });

  it("validates GPS accuracy threshold", () => {
    expect(isGpsAccuracyAcceptable(25, 100)).toBe(true);
    expect(isGpsAccuracyAcceptable(150, 100)).toBe(false);
    expect(isGpsAccuracyAcceptable(null, 100)).toBe(false);
  });
});
