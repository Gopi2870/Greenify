import { describe, expect, it } from "vitest";
import { toCsvString } from "../exportReports";

describe("exportReports", () => {
  it("escapes commas and quotes in CSV output", () => {
    const csv = toCsvString(
      [{ id: "1", title: 'Plastic, "large" pile' }],
      ["id", "title"]
    );
    expect(csv).toBe('id,title\n1,"Plastic, ""large"" pile"');
  });
});
