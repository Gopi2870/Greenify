import { describe, expect, it } from "vitest";
import type { Session } from "@supabase/supabase-js";
import { isSessionExpired } from "../session";

describe("isSessionExpired", () => {
  it("returns true for null session", () => {
    expect(isSessionExpired(null)).toBe(true);
  });

  it("returns true when session is within buffer window", () => {
    const soon = Math.floor(Date.now() / 1000) + 30;
    expect(isSessionExpired({ expires_at: soon } as Session, 60)).toBe(true);
  });

  it("returns false when session is valid beyond buffer", () => {
    const future = Math.floor(Date.now() / 1000) + 3600;
    expect(isSessionExpired({ expires_at: future } as Session, 60)).toBe(false);
  });
});
