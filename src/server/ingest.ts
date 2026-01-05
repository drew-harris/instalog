import Elysia from "elysia";
import { Effect, Schema } from "effect";
import { Ingest } from "@/lib/ingest";
import { makeProjectLayer } from "@/lib/project";
import { runEffectWithProject } from "@/runtime";
import { BadRequestError } from "@/errors";

export const ingestRoutes = new Elysia({ prefix: "/ingest" })
  .derive(({ headers }) => ({
    projectLayer: makeProjectLayer(headers["x-api-key"]),
  }))
  .post("/", ({ body, projectLayer }) =>
    runEffectWithProject(
      Effect.gen(function* () {
        const entry = yield* Schema.decodeUnknown(Ingest.LogEntrySchema)(
          body,
        ).pipe(
          Effect.mapError((e) => new BadRequestError({ message: e.message })),
        );

        return yield* Ingest.ingestLog(entry);
      }),
      projectLayer,
    ),
  );
