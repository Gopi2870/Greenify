import { describe, expect, it } from "vitest";
import { getDefaultRouteForRole, isRoleAtLeast } from "../roles";
import { assertAccountActive } from "../accountStatus";

describe("authorization & roles", () => {
  it("enforces role hierarchy", () => {
    expect(isRoleAtLeast("admin", "mediator")).toBe(true);
    expect(isRoleAtLeast("mediator", "worker")).toBe(true);
    expect(isRoleAtLeast("citizen", "admin")).toBe(false);
  });

  it("maps roles to default portal routes", () => {
    expect(getDefaultRouteForRole("admin")).toBe("/admin");
    expect(getDefaultRouteForRole("mediator")).toBe("/mediator");
    expect(getDefaultRouteForRole("worker")).toBe("/vmc-worker");
    expect(getDefaultRouteForRole("citizen")).toBe("/dashboard");
  });

  it("throws when account is suspended", () => {
    expect(() => assertAccountActive("active")).not.toThrow();
    expect(() => assertAccountActive("suspended", "Policy violation")).toThrow(
      "Account suspended: Policy violation"
    );
  });
});
