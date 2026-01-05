import { Effect, Layer, ManagedRuntime } from "effect";
import { PinoLoggerLayer } from "./logging";
import { InstantLive } from "./lib/instant";

// Request-scoped services (like Auth)
export type RequestServices = never;

const GlobalLayer = Layer.mergeAll(PinoLoggerLayer, InstantLive);

type GlobalServices = Layer.Layer.Success<typeof GlobalLayer>;

export const runtime = ManagedRuntime.make(GlobalLayer);

export const runEffect = <A, E>(
  effect: Effect.Effect<A, E, GlobalServices>,
): Promise<A> =>
  runtime.runPromise(effect.pipe(Effect.tapError((e) => Effect.logError(e))));
