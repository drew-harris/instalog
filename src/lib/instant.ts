import { init } from "@instantdb/admin";
import { Config, Context, Effect, Layer } from "effect";

class Instant extends Context.Tag("instalog/lib/instant")<
  Instant,
  ReturnType<typeof init>
>() {}

export const InstantLive = Layer.effect(
  Instant,
  Effect.gen(function* () {
    const appId = yield* Config.string("INSTANT_APP_ID");
    const adminToken = yield* Config.string("INSTANT_APP_ADMIN_TOKEN");
    return init({
      appId: appId,
      adminToken: adminToken,
    });
  }),
);
