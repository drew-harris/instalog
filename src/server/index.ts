import { Elysia } from "elysia";
import { auth } from "../auth";
import { adminRoutes } from "./adminRoutes";
import { meRoute } from "./meRoute";
import { isElysiaError } from "@/errors";
import { logger } from "@bogeychan/elysia-logger";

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
  // Mount better-auth handler at /api/auth
  .mount("/auth", auth.handler)
  .use(meRoute)
  .use(adminRoutes);

export type App = typeof app;
