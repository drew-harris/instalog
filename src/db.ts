import { drizzle } from "drizzle-orm/bun-sqlite";
import * as schema from "./schema";

import * as SqliteDrizzle from "@effect/sql-drizzle/Sqlite";
import { Config, Context, Layer } from "effect";
import { SqliteClient } from "@effect/sql-sqlite-bun";

export * as schema from "./schema";

export const db = drizzle(process.env.DB_FILE_NAME!, { schema: schema });

const SqliteLive = SqliteClient.layerConfig({
  filename: Config.string("DB_FILE_NAME"),
});

const DbLayer = SqliteDrizzle.layer.pipe(Layer.provide(SqliteLive));

export class Drizzle extends Context.Tag("movies/db/Drizzle")<
  Drizzle,
  Context.Tag.Service<SqliteDrizzle.SqliteDrizzle>
>() {}

export const DrizzleLive = Layer.effect(
  Drizzle,
  SqliteDrizzle.SqliteDrizzle,
).pipe(Layer.provide(DbLayer));
