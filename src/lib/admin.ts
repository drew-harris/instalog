import { Effect, Schema } from "effect";
import { Auth } from "../auth";
import type { UserWithRole } from "better-auth/plugins";

export namespace Admin {
  export const CreateUserSchema = Schema.Struct({
    username: Schema.String,
    password: Schema.String,
  });

  export const getUsers = Effect.fn("getUsers")(function* () {
    const users = yield* Auth.useAuth((a) =>
      a.api.listUsers({ query: {} }),
    ).pipe(Effect.map((a) => a.users as UserWithRole[]));
    return users;
  });

  export const createUser = Effect.fn("admin/create-user")(function* (
    params: typeof CreateUserSchema.Type,
  ) {
    const user = yield* Auth.useAuth((auth) =>
      auth.api.signUpEmail({
        body: {
          email: `${params.username}@movies.drewh.net`,
          username: params.username,
          name: params.username,
          password: params.password,
        },
      }),
    );
    return user;
  });
}
