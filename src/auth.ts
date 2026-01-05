import { betterAuth } from "better-auth";
import { username, admin } from "better-auth/plugins";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import { Effect, Schema } from "effect";

export const auth = betterAuth({
  basePath: "/auth",
  database: drizzleAdapter(db, {
    provider: "sqlite",
  }),
  plugins: [username(), admin()],
  emailAndPassword: { enabled: true, minPasswordLength: 1 },
});

export namespace Auth {
  export class AuthClientError extends Schema.TaggedError<AuthClientError>(
    "AuthClientError",
  )("AuthClientError", {
    message: Schema.String,
    originalError: Schema.Unknown,
  }) {
    readonly status = 500;
    toResponse() {
      return {
        error: "INTERNAL_SERVER_ERROR",
        message: this.message,
      };
    }
  }

  export const useAuth = Effect.fn("useserverauth")(function* <T>(
    fn: (authClient: typeof auth) => Promise<T>,
  ) {
    return yield* Effect.tryPromise({
      try: () => fn(auth),
      catch: (error) => {
        if (error instanceof Error) {
          return new AuthClientError({
            originalError: error,
            message: error.message || "Authentication failed",
          });
        } else {
          return new AuthClientError({
            originalError: error,
            message: "Authentication failed",
          });
        }
      },
    });
  });
}
