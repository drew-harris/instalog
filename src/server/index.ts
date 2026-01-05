import { Elysia } from "elysia";
import { extractEffectError, isElysiaError } from "@/errors";
import { logger } from "@bogeychan/elysia-logger";
import { runEffect } from "@/runtime";
import { Effect } from "effect";
import { ingestRoutes } from "./ingest";

export const app = new Elysia({ prefix: "/api" })
  .use(
    logger({
      level: "info",
    }),
  )
  // Global error handler for Effect errors
  .onError(({ error, status }) => {
    // Extract underlying error from Effect's FiberFailure wrapper
    const extracted = extractEffectError(error);

    if (isElysiaError(extracted)) {
      return status(extracted.status as 400, extracted.toResponse());
    }
    // Fallback for unknown errors
    return status(500, {
      error: "INTERNAL_SERVER_ERROR",
      message: extracted instanceof Error ? extracted.message : "Unknown error",
    });
  })
  .get("/test", () =>
    runEffect(
      Effect.succeed({
        hi: "working",
      }),
    ),
  )
  .use(ingestRoutes);

export type App = typeof app;
