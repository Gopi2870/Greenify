import { describe, expect, it } from "vitest";
import { queryReports, type QueryableReport } from "../reportQuery";

const sample: QueryableReport[] = [
  { id: "1", title: "Plastic bottles", address: "Main St", category: "plastic", status: "submitted", created_at: "2026-12-01T10:00:00Z" },
  { id: "2", title: "Organic pile", address: "Park Ave", category: "organic", status: "verified", created_at: "2026-12-02T10:00:00Z" },
  { id: "3", title: "Broken glass", address: "Main St", category: "mixed", status: "submitted", created_at: "2026-12-03T10:00:00Z" },
];

describe("queryReports", () => {
  it("filters by status and search", () => {
    const res = queryReports(sample, { status: "submitted", search: "main" });
    expect(res.total).toBe(2);
    expect(res.items.map((i) => i.id)).toEqual(["3", "1"]);
  });

  it("paginates results", () => {
    const res = queryReports(sample, { page: 2, pageSize: 2, sortBy: "oldest" });
    expect(res.totalPages).toBe(2);
    expect(res.items.map((i) => i.id)).toEqual(["3"]);
  });
});
