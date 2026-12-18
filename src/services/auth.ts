import type { AuthChangeEvent, Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { AppError } from "@/lib/errors";
import { signupSchema, loginSchema, emailSchema, passwordSchema, type SignupInput, type LoginInput } from "@/lib/validations";

export type UserRole = "citizen" | "mediator" | "worker" | "admin";

export async function getCurrentSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new AppError(error.message, "AUTH_ERROR", undefined, error);
  }
  return data.session;
}

export async function getCurrentUser(): Promise<User | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    throw new AppError(error.message, "AUTH_ERROR", undefined, error);
  }
  return data.user;
}

export async function refreshSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.refreshSession();
  if (error) {
    throw new AppError(error.message, "AUTH_ERROR", undefined, error);
  }
  return data.session;
}

export { isSessionExpired } from "@/lib/session";

export function subscribeToAuthChanges(
  callback: (event: AuthChangeEvent, session: Session | null) => void
): () => void {
  const { data } = supabase.auth.onAuthStateChange(callback);
  return () => {
    data.subscription.unsubscribe();
  };
}

export async function signInWithEmail(input: LoginInput) {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message ?? "Invalid login credentials", "VALIDATION_ERROR");
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    throw new AppError(error.message, "AUTH_ERROR", undefined, error);
  }
  return data;
}

export async function requestPasswordReset(email: string, redirectTo?: string): Promise<void> {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message ?? "Invalid email address", "VALIDATION_ERROR");
  }

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: redirectTo ?? `${window.location.origin}/login`,
  });

  if (error) {
    throw new AppError(error.message, "AUTH_ERROR", undefined, error);
  }
}

export async function updatePassword(newPassword: string): Promise<void> {
  const parsed = passwordSchema.safeParse(newPassword);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message ?? "Invalid password", "VALIDATION_ERROR");
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data,
  });

  if (error) {
    throw new AppError(error.message, "AUTH_ERROR", undefined, error);
  }
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new AppError(error.message, "AUTH_ERROR", undefined, error);
  }
}

export async function signUpWithEmail(input: SignupInput, emailRedirectTo?: string) {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message ?? "Invalid signup data", "VALIDATION_ERROR");
  }

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: emailRedirectTo ?? `${window.location.origin}/login`,
      data: {
        full_name: parsed.data.fullName,
        role: "citizen",
      },
    },
  });

  if (error) {
    throw new AppError(error.message, "AUTH_ERROR", undefined, error);
  }
  return data;
}

export async function resendVerificationEmail(email: string): Promise<void> {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message ?? "Invalid email address", "VALIDATION_ERROR");
  }

  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data,
  });

  if (error) {
    throw new AppError(error.message, "AUTH_ERROR", undefined, error);
  }
}
