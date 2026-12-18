export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogContext {
  [key: string]: unknown;
}

const isDev = import.meta.env.DEV;

function formatEntry(level: LogLevel, message: string, context?: LogContext): unknown[] {
  const timestamp = new Date().toISOString();
  const prefix = `[Greenify][${level.toUpperCase()}][${timestamp}] ${message}`;
  return context ? [prefix, context] : [prefix];
}

export const logger = {
  debug(message: string, context?: LogContext): void {
    if (isDev) {
      console.debug(...formatEntry("debug", message, context));
    }
  },
  info(message: string, context?: LogContext): void {
    if (isDev) {
      console.info(...formatEntry("info", message, context));
    }
  },
  warn(message: string, context?: LogContext): void {
    console.warn(...formatEntry("warn", message, context));
  },
  error(message: string, context?: LogContext): void {
    console.error(...formatEntry("error", message, context));
  },
};
