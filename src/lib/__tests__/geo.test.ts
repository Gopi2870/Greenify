import { describe, expect, it } from "vitest";
import { findPotentialDuplicates, haversineDistanceMeters } from "../geo";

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
});
