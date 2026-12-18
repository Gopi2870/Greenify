export type ErrorCode =
  | "UNKNOWN_ERROR"
  | "NETWORK_ERROR"
  | "AUTH_ERROR"
  | "PERMISSION_DENIED"
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT";

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode?: number;
  public readonly cause?: unknown;

  constructor(
    message: string,
    code: ErrorCode = "UNKNOWN_ERROR",
    statusCode?: number,
    cause?: unknown
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
    this.cause = cause;
  }
}

export function isNetworkError(error: unknown): boolean {
  if (error instanceof TypeError && error.message.toLowerCase().includes("fetch")) {
    return true;
  }
  if (error instanceof Error && error.message.toLowerCase().includes("network")) {
    return true;
  }
  return false;
}

export function normalizeError(error: unknown, fallbackMessage = "An unexpected error occurred."): AppError {
  if (error instanceof AppError) {
    return error;
  }
  if (isNetworkError(error)) {
    return new AppError(
      "Network connection error. Please check your internet connection and try again.",
      "NETWORK_ERROR",
      undefined,
      error
    );
  }
  if (error instanceof Error) {
    return new AppError(error.message || fallbackMessage, "UNKNOWN_ERROR", undefined, error);
  }
  if (typeof error === "string" && error.trim().length > 0) {
    return new AppError(error, "UNKNOWN_ERROR");
  }
  return new AppError(fallbackMessage, "UNKNOWN_ERROR", undefined, error);
}

export function getErrorMessage(error: unknown, fallbackMessage = "An unexpected error occurred."): string {
  return normalizeError(error, fallbackMessage).message;
}
