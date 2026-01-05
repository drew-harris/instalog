import pino from "pino";
import { Logger, HashMap } from "effect";

const pinoInstance = pino();

export namespace Log {
  export const log = pinoInstance.info.bind(pinoInstance);
  export const info = pinoInstance.info.bind(pinoInstance);
  export const error = pinoInstance.error.bind(pinoInstance);
}

// Custom Effect logger that integrates with pino
export const PinoLogger = Logger.make(({ logLevel, message, annotations }) => {
  // Convert annotations HashMap to plain object
  const annotationsObj: Record<string, unknown> = {};
  for (const [key, value] of HashMap.toEntries(annotations)) {
    annotationsObj[key] = value;
  }

  // Extract message string and merge any additional key-values
  let logMessage: string;
  let additionalData: Record<string, unknown> = {};

  if (typeof message === "string") {
    logMessage = message;
  } else if (Array.isArray(message)) {
    // Effect often passes message as an array of arguments
    const [first, ...rest] = message;
    if (typeof first === "string") {
      logMessage = first;
      // Check if remaining args are objects to merge
      for (const arg of rest) {
        if (arg && typeof arg === "object") {
          additionalData = { ...additionalData, ...arg };
        }
      }
    } else if (first && typeof first === "object") {
      // First arg is an object, extract message if present
      const { message: msg, ...restData } = first as Record<string, unknown>;
      logMessage = typeof msg === "string" ? msg : JSON.stringify(first);
      additionalData = restData;
    } else {
      logMessage = JSON.stringify(message);
    }
  } else if (message && typeof message === "object") {
    const { message: msg, ...restData } = message as Record<string, unknown>;
    logMessage = typeof msg === "string" ? msg : JSON.stringify(message);
    additionalData = restData;
  } else {
    logMessage = String(message);
  }

  // Merge annotations with additional data from message
  const mergedData = { ...annotationsObj, ...additionalData };

  // Map Effect log levels to pino methods
  const level = logLevel._tag.toLowerCase();

  switch (level) {
    case "trace":
      pinoInstance.trace(mergedData, logMessage);
      break;
    case "debug":
      pinoInstance.debug(mergedData, logMessage);
      break;
    case "info":
      pinoInstance.info(mergedData, logMessage);
      break;
    case "warning":
      pinoInstance.warn(mergedData, logMessage);
      break;
    case "error":
      pinoInstance.error(mergedData, logMessage);
      break;
    case "fatal":
      pinoInstance.fatal(mergedData, logMessage);
      break;
    default:
      pinoInstance.info(mergedData, logMessage);
  }
});

// Layer to replace the default Effect logger with pino
export const PinoLoggerLayer = Logger.replace(Logger.defaultLogger, PinoLogger);
