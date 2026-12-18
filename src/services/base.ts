import type { PostgrestError } from "@supabase/supabase-js";
import { AppError, type ErrorCode } from "@/lib/errors";

export interface ServiceResult<T> {
  data: T;
  error: null;
}

function mapPostgrestCode(code?: string): ErrorCode {
  switch (code) {
    case "PGRST116":
      return "NOT_FOUND";
    case "23505":
      return "CONFLICT";
    case "42501":
      return "PERMISSION_DENIED";
    case "23503":
    case "23502":
    case "22P02":
      return "VALIDATION_ERROR";
    default:
      return "UNKNOWN_ERROR";
  }
}

export function mapSupabaseError(error: PostgrestError | Error, fallback = "Database request failed"): AppError {
  if ("code" in error && typeof error.code === "string") {
    return new AppError(error.message || fallback, mapPostgrestCode(error.code), undefined, error);
  }
  return new AppError(error.message || fallback, "UNKNOWN_ERROR", undefined, error);
}

export function unwrapSupabaseResponse<T>(
  response: { data: T | null; error: PostgrestError | null },
  fallbackMessage = "Database request failed"
): T {
  if (response.error) {
    throw mapSupabaseError(response.error, fallbackMessage);
  }
  if (response.data === null) {
    throw new AppError(fallbackMessage, "NOT_FOUND");
  }
  return response.data;
}
