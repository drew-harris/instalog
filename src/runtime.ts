import { Effect, Layer, ManagedRuntime } from "effect";
import { PinoLoggerLayer } from "./logging";
import { Instant } from "./lib/instant";
import type { Project } from "./lib/project";

export type RequestServices = Project;

const GlobalLayer = Layer.mergeAll(PinoLoggerLayer, Instant.Layer);

type GlobalServices = Layer.Layer.Success<typeof GlobalLayer>;

export const runtime = ManagedRuntime.make(GlobalLayer);

export const runEffect = <A, E>(
  effect: Effect.Effect<A, E, GlobalServices>,
): Promise<A> =>
  runtime.runPromise(effect.pipe(Effect.tapError((e) => Effect.logError(e))));

export const runEffectWithProject = <A, E, LayerE>(
  effect: Effect.Effect<A, E, GlobalServices | Project>,
  projectLayer: Layer.Layer<Project, LayerE, GlobalServices>,
): Promise<A> =>
  runtime.runPromise(
    Effect.provide(effect, projectLayer).pipe(
      Effect.tapError((e) => Effect.logError(e)),
    ),
  );
