import { describe, expect, it } from "vitest";
import { loginSchema, wasteReportSchema } from "../validations";

describe("validations", () => {
  it("validates login input", () => {
    expect(loginSchema.safeParse({ email: "user@example.com", password: "secret" }).success).toBe(true);
    expect(loginSchema.safeParse({ email: "bad-email", password: "" }).success).toBe(false);
  });

  it("validates waste report input", () => {
    const valid = wasteReportSchema.safeParse({
      title: "Overflowing bin on Main St",
      description: "Plastic and mixed waste overflowing near the bus stop.",
      category: "plastic",
      address: "123 Main St",
      latitude: 22.3072,
      longitude: 73.1812,
    });
    expect(valid.success).toBe(true);
  });
});
