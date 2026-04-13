type LogLevel = "INFO" | "WARN" | "ERROR";

interface LogMeta {
  [key: string]: unknown;
}

function formatLog(level: LogLevel, message: string, meta?: LogMeta): string {
  const timestamp = new Date().toISOString();
  const parts = [`[${timestamp}]`, `[${level}]`, message];
  if (meta && Object.keys(meta).length > 0) {
    parts.push(JSON.stringify(meta));
  }
  return parts.join(" ");
}

interface Logger {
  info: (message: string, meta?: LogMeta) => void;
  warn: (message: string, meta?: LogMeta) => void;
  error: (message: string, meta?: LogMeta) => void;
}

const logger: Logger = {
  info(message: string, meta?: LogMeta) {
    console.log(formatLog("INFO", message, meta));
  },

  warn(message: string, meta?: LogMeta) {
    console.warn(formatLog("WARN", message, meta));
  },

  error(message: string, meta?: LogMeta) {
    const errorMeta: LogMeta = { ...meta };
    if (
      process.env.NODE_ENV === "production" &&
      meta?.error instanceof Error
    ) {
      errorMeta.stack = (meta.error as Error).stack;
    }
    console.error(formatLog("ERROR", message, errorMeta));
  },
};

export { logger };
export type { Logger, LogMeta };
