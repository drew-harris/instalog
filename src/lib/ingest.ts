import { Schema } from "effect";

export namespace Ingest {
  export const LogEntrySchema = Schema.Struct({
    message: Schema.String,
  }).pipe(
    Schema.extend(Schema.Record({ key: Schema.String, value: Schema.Unknown })),
  );

  export type LogEntry = Schema.Schema.Type<typeof LogEntrySchema>;
}
