import { Effect } from "effect";
import type { Treaty } from "@elysiajs/eden";
import { EdenApiError, EdenFetchError } from "@/errors";

/**
 * Wraps an Eden treaty call, converting the { data, error } response to an Effect.
 */
export const fromEden = <T extends Record<number, unknown>>(
  call: Promise<Treaty.TreatyResponse<T>>,
): Effect.Effect<
  NonNullable<Treaty.TreatyResponse<T>["data"]>,
  EdenApiError | EdenFetchError
> =>
  Effect.tryPromise({
    try: () => call,
    catch: (cause) => new EdenFetchError({ cause }),
  }).pipe(
    Effect.flatMap((res) =>
      res.error
        ? Effect.fail(
            new EdenApiError({
              status: res.error.status,
              value: res.error.value,
            }),
          )
        : Effect.succeed(res.data!),
    ),
  );

/**
 * Type helper to transform Eden treaty response types to Effect types.
 * Converts Promise<TreatyResponse<T>> to Effect<Data, EdenApiError | EdenFetchError>
 */
type EffectifyResponse<T> =
  T extends Promise<Treaty.TreatyResponse<infer R>>
    ? Effect.Effect<
        NonNullable<Treaty.TreatyResponse<R>["data"]>,
        EdenApiError | EdenFetchError
      >
    : T;

/**
 * Recursively transforms an Eden treaty client type to return Effects instead of Promises.
 */
export type EffectEden<T> = {
  [K in keyof T]: T[K] extends (...args: infer A) => infer R
    ? (...args: A) => EffectifyResponse<R>
    : T[K] extends object
      ? EffectEden<T[K]>
      : T[K];
};

// HTTP methods that Eden uses - when the last path is one of these and apply is called,
// it's the actual request execution
const HTTP_METHODS = new Set([
  "get",
  "post",
  "put",
  "delete",
  "patch",
  "options",
  "head",
  "connect",
  "subscribe",
]);

/**
 * Creates a proxy that recursively wraps all Eden treaty methods to return Effects.
 *
 * Eden's client is itself a Proxy that builds up the URL path through property access,
 * then executes the request when an HTTP method (get, post, etc.) is called.
 *
 * This wrapper intercepts those HTTP method calls and wraps their Promise results in Effects.
 *
 * @example
 * ```ts
 * import { treaty } from "@elysiajs/eden";
 * import { effectEden } from "@/lib/eden-effect";
 *
 * const rawClient = treaty<App>(baseUrl);
 * const api = effectEden(rawClient.api);
 *
 * // Now returns Effect instead of Promise
 * const meEffect = api.me.get();
 * // Effect<{ user: {...}, session: {...} }, EdenApiError | EdenFetchError>
 * ```
 */
export function effectEden<T extends object>(target: T): EffectEden<T> {
  const createProxy = (edenTarget: unknown, paths: string[] = []): unknown => {
    return new Proxy(() => {}, {
      // Handle property access (e.g., api.test.ping.get)
      get(_, prop) {
        if (typeof prop === "symbol") {
          return (edenTarget as Record<symbol, unknown>)[prop];
        }

        // Access the property on Eden's proxy (this gives us the next proxy in the chain)
        const value = (edenTarget as Record<string, unknown>)[prop];

        // Continue wrapping with the new path segment
        return createProxy(value, [...paths, prop]);
      },

      // Handle function calls (e.g., api.test.ping.get() or api.users({ id: '123' }))
      apply(_, __, args) {
        const lastPath = paths.at(-1);

        // If the last path is an HTTP method, this is the actual request
        if (lastPath && HTTP_METHODS.has(lastPath)) {
          // Call Eden's function which returns a Promise
          const promise = (
            edenTarget as (...args: unknown[]) => Promise<unknown>
          )(...args);

          // Wrap the Promise in Effect
          return fromEden(
            promise as Promise<Treaty.TreatyResponse<Record<number, unknown>>>,
          );
        }

        // Otherwise, this is a dynamic path param call like api.users({ id: '123' })
        // Call Eden's function and continue proxying the result
        const result = (edenTarget as (...args: unknown[]) => unknown)(...args);
        return createProxy(result, paths);
      },
    });
  };

  return createProxy(target) as EffectEden<T>;
}
