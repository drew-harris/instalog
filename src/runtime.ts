import { Effect, Layer, ManagedRuntime } from "effect";
import { PinoLoggerLayer } from "./logging";
import type { User, Session } from "./lib/Auth";
import { JellyfinClientLive } from "./lib/jellyfin";
import { DrizzleLive } from "./db";

// Request-scoped services (like Auth)
export type RequestServices = User | Session;

const GlobalLayer = Layer.mergeAll(
  PinoLoggerLayer,
  JellyfinClientLive,
  DrizzleLive,
);

type GlobalServices = Layer.Layer.Success<typeof GlobalLayer>;

export const runtime = ManagedRuntime.make(GlobalLayer);

export const runEffect = <A, E>(
  effect: Effect.Effect<A, E, GlobalServices>,
): Promise<A> =>
  runtime.runPromise(effect.pipe(Effect.tapError((e) => Effect.logError(e))));

export const runEffectWithAuth = <A, E, R extends RequestServices>(
  effect: Effect.Effect<A, E, R>,
  authLayer: Layer.Layer<R, E>,
): Promise<A> =>
  runtime.runPromise(
    Effect.provide(effect, authLayer).pipe(
      Effect.annotateLogs({ authEnabled: true }),
    ),
  );
