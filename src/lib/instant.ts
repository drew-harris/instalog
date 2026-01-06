import { init } from "@instantdb/admin";
import { Config, Context, Effect, Layer as EffectLayer, Schema } from "effect";
import appSchema from "@/instant.schema";

type InstantAdmin = ReturnType<typeof init<typeof appSchema>>;

export namespace Instant {
  export class Client extends Context.Tag("instalog/Instant")<
    Client,
    InstantAdmin
  >() {}

  export class InstantError extends Schema.TaggedError<InstantError>(
    "InstantInstantError",
  )("InstantInstantError", {
    message: Schema.String,
    originalError: Schema.Unknown,
  }) {
    readonly status = 500;
    toResponse() {
      return {
        error: "INSTANT_ERROR",
        message: this.message,
      };
    }
  }

  export const use = Effect.fn("Instant.use")(function* <T>(
    fn: (db: InstantAdmin) => Promise<T>,
  ) {
    const db = yield* Client;
    return yield* Effect.tryPromise({
      try: () => fn(db),
      catch: (error) =>
        new InstantError({
          originalError: error,
          message:
            error instanceof InstantError ? error.message : "InstantDB error",
        }),
    });
  });

  export const Layer = EffectLayer.effect(
    Client,
    Effect.gen(function* () {
      const appId = yield* Config.string("INSTANT_APP_ID");
      const adminToken = yield* Config.string("INSTANT_APP_ADMIN_TOKEN");
      return init({
        appId: appId,
        adminToken: adminToken,
        schema: appSchema,
      });
    }),
  );
}
