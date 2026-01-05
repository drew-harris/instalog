import { Admin } from "@/lib/admin";
import { Jellyfin } from "@/lib/jellyfin";
import { runEffect } from "@/runtime";
import { Effect, Schema } from "effect";
import { Elysia } from "elysia";

export const adminRoutes = new Elysia({ prefix: "/admin" })
  .post(
    "/users",
    async ({ body }) => {
      return runEffect(
        Effect.gen(function* () {
          const user = yield* Admin.createUser(body);
          yield* Jellyfin.createUser({
            ...body,
            id: user.user.id,
          });
          return user;
        }),
      );
    },
    {
      body: Schema.standardSchemaV1(Admin.CreateUserSchema),
    },
  )
  .get("/users", async () => {
    return runEffect(Jellyfin.getUsers);
  });
