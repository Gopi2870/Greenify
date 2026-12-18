import { describe, expect, it } from "vitest";
import { buildLeaderboard, estimateCo2SavedKg, generateEcoCertificate } from "../ecoImpact";

describe("ecoImpact", () => {
  it("ranks leaderboard entries by points", () => {
    const board = buildLeaderboard([
      { userId: "u1", displayName: "Asha", points: 100, verifiedReports: 4 },
      { userId: "u2", displayName: "Ravi", points: 250, verifiedReports: 9 },
    ]);
    expect(board[0].userId).toBe("u2");
    expect(board[0].rank).toBe(1);
  });

  it("generates eco-certificate with CO2 estimate", () => {
    const cert = generateEcoCertificate("abcdef12-3456", "Asha", 5);
    expect(cert.certificateId).toBe("GRN-ABCDEF12-5");
    expect(cert.co2SavedKg).toBe(estimateCo2SavedKg(5));
  });
});
