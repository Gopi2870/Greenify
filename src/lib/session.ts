import type { Session } from "@supabase/supabase-js";

export function isSessionExpired(session: Session | null, bufferSeconds = 60): boolean {
  if (!session?.expires_at) {
    return true;
  }
  const nowSeconds = Math.floor(Date.now() / 1000);
  return session.expires_at - bufferSeconds <= nowSeconds;
}
