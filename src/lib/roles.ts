import type { UserRole } from "@/services/auth";

export const ROLE_LABELS: Record<UserRole, string> = {
  citizen: "Citizen",
  mediator: "Mediator",
  worker: "VMC Worker",
  admin: "Administrator",
};

const ROLE_WEIGHT: Record<UserRole, number> = {
  citizen: 1,
  worker: 2,
  mediator: 3,
  admin: 4,
};

export function isRoleAtLeast(current: UserRole, required: UserRole): boolean {
  return ROLE_WEIGHT[current] >= ROLE_WEIGHT[required];
}

export function getDefaultRouteForRole(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "mediator":
      return "/mediator";
    case "worker":
      return "/vmc-worker";
    case "citizen":
    default:
      return "/dashboard";
  }
}
