import {
  id,
  init,
  type InstaQLParams,
  type InstaQLResult,
} from "@instantdb/core";
import { Atom, Result } from "@effect-atom/atom-react";
import { Effect } from "effect";
import schema, { type AppSchema } from "@/instant.schema";

// Client-side app ID (not a secret - this is the public identifier)
const INSTANT_APP_ID = "06051b2d-786c-4534-9496-0a180fee5195";

// Singleton client instance for client-side use
export const db = init({ appId: INSTANT_APP_ID, schema });

/**
 * Creates a subscription-based query atom that wraps InstantDB's subscribeQuery.
 * The atom automatically subscribes when mounted and cleans up when disposed.
 *
 * @example
 * const logsAtom = queryAtom({ logs: { $: { limit: 50 }, project: {} } })
 */
export function queryAtom<const Q extends InstaQLParams<AppSchema>>(query: Q) {
  type Data = InstaQLResult<AppSchema, Q>;

  return Atom.readable<Result.Result<Data, Error>>((get) => {
    const unsubscribe = (db.subscribeQuery as any)(query, (resp: any) => {
      if (resp.error) {
        get.setSelf(Result.fail(new Error(resp.error.message)));
      } else if (resp.data) {
        get.setSelf(Result.success(resp.data as Data));
      }
    });

    get.addFinalizer(unsubscribe);
    return Result.initial();
  });
}

/**
 * Creates a parameterized query atom family.
 * Same arguments return the same atom instance (stable reference).
 *
 * @example
 * const logByIdAtom = queryAtomFamily((id: string) => ({
 *   logs: { $: { where: { id } } }
 * }))
 */
export function queryAtomFamily<Arg, const Q extends InstaQLParams<AppSchema>>(
  queryFn: (arg: Arg) => Q,
) {
  return Atom.family((arg: Arg) => queryAtom(queryFn(arg)));
}

/**
 * Creates a mutation atom that wraps InstantDB's transact.
 *
 * @example
 * const createLogAtom = mutationAtom((message: string) =>
 *   db.tx.logs[id()].update({ message, timestamp: Date.now() })
 * )
 */
export function mutationAtom<Arg>(
  txFn: (arg: Arg) => Parameters<typeof db.transact>[0],
) {
  return Atom.fn(
    Effect.fnUntraced(function* (arg: Arg) {
      yield* Effect.promise(() => db.transact(txFn(arg)));
    }),
  );
}

export { id };
