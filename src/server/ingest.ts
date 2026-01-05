import Elysia from "elysia";
import { Effect, Schema } from "effect";
import { Ingest } from "@/lib/ingest";
import { runEffect } from "@/runtime";
import { BadRequestError } from "@/errors";

export const ingestRoutes = new Elysia({ prefix: "/ingest" }).post(
  "/",
  ({ body }) =>
    runEffect(
      Effect.gen(function* () {
        const entry = yield* Schema.decodeUnknown(Ingest.LogEntrySchema)(
          body,
        ).pipe(
          Effect.mapError(
            (e) => new BadRequestError({ message: e.message }),
          ),
        );
        console.log("Received log entry:", entry);
        return { success: true };
      }),
    ),
);
