import { isMapboxConfigured } from "@/lib/mapbox";
import { logger } from "@/lib/logger";

export interface DiagnosticSnapshot {
  timestamp: string;
  online: boolean;
  mapboxConfigured: boolean;
  supabaseConfigured: boolean;
}

export function collectDiagnostics(): DiagnosticSnapshot {
  const snapshot: DiagnosticSnapshot = {
    timestamp: new Date().toISOString(),
    online: typeof navigator !== "undefined" ? navigator.onLine : true,
    mapboxConfigured: isMapboxConfigured(),
    supabaseConfigured: Boolean(import.meta.env.VITE_SUPABASE_URL),
  };
  logger.info("Collected diagnostic snapshot", { ...snapshot });
  return snapshot;
}
