import React, { createContext, useContext, useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getCurrentSession, subscribeToAuthChanges, type UserRole } from "@/services/auth";
import { logger } from "@/lib/logger";

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  role: UserRole;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  user: null,
  role: "citizen",
  isLoading: true,
});

function extractRole(user: User | null): UserRole {
  const raw = user?.app_metadata?.role ?? user?.user_metadata?.role;
  if (raw === "mediator" || raw === "worker" || raw === "admin" || raw === "citizen") {
    return raw;
  }
  return "citizen";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    getCurrentSession()
      .then((initialSession) => {
        if (mounted) {
          setSession(initialSession);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        logger.error("Failed to initialize auth session", { error: String(err) });
        if (mounted) setIsLoading(false);
      });

    const unsubscribe = subscribeToAuthChanges((_event, nextSession) => {
      if (mounted) {
        setSession(nextSession);
        setIsLoading(false);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const user = session?.user ?? null;
  const role = extractRole(user);

  return (
    <AuthContext.Provider value={{ session, user, role, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
