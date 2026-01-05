import { Elysia } from "elysia";
import { isElysiaError } from "@/errors";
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
  .onError(({ error, set }) => {
    if (isElysiaError(error)) {
      set.status = error.status;
      return error.toResponse();
    }
    // Fallback for unknown errors
    set.status = 500;
    return {
      error: "INTERNAL_SERVER_ERROR",
      message: error instanceof Error ? error.message : "Unknown error",
    };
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
