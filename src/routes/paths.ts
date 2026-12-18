export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  SIGNUP: "/signup",
  ABOUT: "/about",
  CONTACT: "/contact",
  HOW_IT_WORKS: "/how-it-works",
  ACTIVITIES: "/activities",
  SUBSCRIPTION: "/subscription",
  REPORT: "/report",
  DASHBOARD: "/dashboard",
  DASHBOARD_PROFILE: "/dashboard/profile",
  DASHBOARD_REPORTS: "/dashboard/reports",
  DASHBOARD_WALLET: "/dashboard/wallet",
  MEDIATOR: "/mediator",
  VMC_WORKER: "/vmc-worker",
  ADMIN: "/admin",
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
