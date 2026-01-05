import { Elysia } from "elysia";
import { extractEffectError, isElysiaError } from "@/errors";
import { logger } from "@bogeychan/elysia-logger";
import { runEffect } from "@/runtime";
import { Effect } from "effect";
import { ingestRoutes } from "./ingest";
import { resetRoutes } from "./reset";

export const app = new Elysia({ prefix: "/api" })
  .use(
    logger({
      level: "info",
    }),
  )
  // Global error handler for Effect errors
  .onError(({ error, set }) => {
    // Extract underlying error from Effect's FiberFailure wrapper
    const extracted = extractEffectError(error);

    if (isElysiaError(extracted)) {
      set.status = extracted.status;
      return extracted.toResponse();
    }
    // Fallback for unknown errors
    set.status = 500;
    return {
      error: "INTERNAL_SERVER_ERROR",
      message: extracted instanceof Error ? extracted.message : "Unknown error",
    };
  })
  .get("/test", () =>
    runEffect(
      Effect.succeed({
        hi: "working",
      }),
    ),
  )
  .use(ingestRoutes)
  .use(resetRoutes);

export type App = typeof app;
