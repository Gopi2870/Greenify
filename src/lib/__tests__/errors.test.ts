import { describe, expect, it } from "vitest";
import { AppError, getErrorMessage, normalizeError } from "../errors";

describe("errors", () => {
  it("preserves AppError instances", () => {
    const err = new AppError("Forbidden", "PERMISSION_DENIED", 403);
    expect(normalizeError(err)).toBe(err);
    expect(getErrorMessage(err)).toBe("Forbidden");
  });

  it("normalizes standard Error instances", () => {
    const err = new Error("Something broke");
    const normalized = normalizeError(err);
    expect(normalized).toBeInstanceOf(AppError);
    expect(normalized.message).toBe("Something broke");
  });

  it("normalizes unknown values with fallback message", () => {
    const normalized = normalizeError(null, "Fallback");
    expect(normalized.message).toBe("Fallback");
  });
});
