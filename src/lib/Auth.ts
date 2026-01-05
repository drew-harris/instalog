import { Context, Effect, Layer } from "effect";
import { UnauthorizedError } from "@/errors";
import { auth } from "@/auth";

// The authenticated user data
export interface AuthUser {
  readonly id: string;
  readonly email: string | null;
  readonly name: string | null;
  readonly role: string | null;
}

// Session data from better-auth
export interface SessionData {
  readonly token: string;
  readonly expiresAt: Date;
}

// Auth service - yielding this in a procedure means the route requires auth
export class User extends Context.Tag("User")<User, AuthUser>() {}

// Session service - provides session info alongside user
export class Session extends Context.Tag("Session")<Session, SessionData>() {}

// Headers type from Elysia context
type ElysiaHeaders = Record<string, string | undefined>;

// Convert Elysia headers to Web Standard Headers
const toHeaders = (headers: ElysiaHeaders): Headers =>
  new Headers(
    Object.fromEntries(
      Object.entries(headers).filter(
        (entry): entry is [string, string] => entry[1] !== undefined,
      ),
    ),
  );

// Validate session using better-auth and return user + session
const validateSession = (headers: ElysiaHeaders) =>
  Effect.gen(function* () {
    const session = yield* Effect.tryPromise({
      try: () => auth.api.getSession({ headers: toHeaders(headers) }),
      catch: (error) =>
        new UnauthorizedError({
          reason:
            error instanceof Error ? error.message : "Session check failed",
        }),
    });

    if (!session?.user) {
      return yield* new UnauthorizedError({ reason: "Not authenticated" });
    }

    return {
      user: {
        id: session.user.id,
        email: session.user.email ?? null,
        name: session.user.name ?? null,
        role: session.user.role ?? null,
      } satisfies AuthUser,
      session: {
        token: session.session.token,
        expiresAt: session.session.expiresAt,
      } satisfies SessionData,
    };
  });

// Create Auth layer from request headers
// Returns a Layer that provides User + Session or fails with UnauthorizedError
export const makeAuthLayer = (
  headers: ElysiaHeaders,
): Layer.Layer<User | Session, UnauthorizedError> =>
  Layer.effect(
    User,
    validateSession(headers).pipe(Effect.map((result) => result.user)),
  ).pipe(
    Layer.merge(
      Layer.effect(
        Session,
        validateSession(headers).pipe(Effect.map((result) => result.session)),
      ),
    ),
  );

// Simpler version that only provides User (no session data)
export const makeUserLayer = (
  headers: ElysiaHeaders,
): Layer.Layer<User, UnauthorizedError> =>
  Layer.effect(
    User,
    validateSession(headers).pipe(Effect.map((result) => result.user)),
  );
