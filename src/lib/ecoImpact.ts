export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  points: number;
  verifiedReports: number;
  rank: number;
}

export function buildLeaderboard(
  entries: Omit<LeaderboardEntry, "rank">[]
): LeaderboardEntry[] {
  return [...entries]
    .sort((a, b) => b.points - a.points || b.verifiedReports - a.verifiedReports)
    .map((entry, idx) => ({ ...entry, rank: idx + 1 }));
}

export function estimateCo2SavedKg(verifiedReportsCount: number): number {
  return Math.round(verifiedReportsCount * 2.4 * 10) / 10;
}

export interface EcoCertificate {
  certificateId: string;
  recipientName: string;
  verifiedReports: number;
  co2SavedKg: number;
  issuedAt: string;
}

export function generateEcoCertificate(
  userId: string,
  recipientName: string,
  verifiedReports: number
): EcoCertificate {
  return {
    certificateId: `GRN-${userId.slice(0, 8).toUpperCase()}-${verifiedReports}`,
    recipientName,
    verifiedReports,
    co2SavedKg: estimateCo2SavedKg(verifiedReports),
    issuedAt: new Date().toISOString(),
  };
}
