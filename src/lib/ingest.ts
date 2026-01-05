import { Effect, Schema } from "effect";
import { id } from "@instantdb/admin";
import { Instant } from "./instant";
import { Project } from "./project";

export namespace Ingest {
  export const LogEntrySchema = Schema.Struct({
    message: Schema.String,
  }).pipe(
    Schema.extend(Schema.Record({ key: Schema.String, value: Schema.Unknown })),
  );

  export type LogEntry = Schema.Schema.Type<typeof LogEntrySchema>;

  export const ingestLog = (entry: LogEntry) =>
    Effect.gen(function* () {
      const project = yield* Project;

      const { message, ...rest } = entry;
      const timestamp = Date.now();
      const metadata = Object.keys(rest).length > 0 ? rest : undefined;
      const logId = id();

      yield* Instant.use((db) =>
        db.transact(
          db.tx.logs[logId]!.update({
            message,
            timestamp,
            metadata,
          }).link({ project: project.id }),
        ),
      );

      return { success: true };
    });
}
