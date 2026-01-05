import { Drizzle, schema } from "@/db";
import { Jellyfin as JellyfinSDK, Api } from "@jellyfin/sdk";
import { getUserApi } from "@jellyfin/sdk/lib/utils/api/user-api";
import { Config, Context, Effect, Layer, Schema } from "effect";

// Tagged service for Jellyfin API
class JellyfinClient extends Context.Tag("JellyfinClient")<
  JellyfinClient,
  Api
>() {}

// Layer that creates the Jellyfin API from config
const JellyfinClientLive = Layer.effect(
  JellyfinClient,
  Effect.gen(function* () {
    const apiKey = yield* Config.string("JELLYFIN_API_KEY");
    const baseUrl = yield* Config.string("JELLYFIN_URL");

    const jellyfin = new JellyfinSDK({
      clientInfo: { name: "Movies", version: "1.0.0" },
      deviceInfo: { name: "Server", id: "movies-server" },
    });

    return jellyfin.createApi(baseUrl, apiKey);
  }),
);

export { JellyfinClient, JellyfinClientLive };

export namespace Jellyfin {
  export class JellyfinError extends Schema.TaggedError<JellyfinError>(
    "JellyfinError",
  )("JellyfinError", {
    message: Schema.String,
    originalError: Schema.Unknown,
  }) {
    readonly status = 500;
    toResponse() {
      return {
        error: "JELLYFIN_ERROR",
        message: this.message,
      };
    }
  }

  export const use = Effect.fn("Jellyfin.use")(function* <T>(
    fn: (api: Api) => Promise<T>,
  ) {
    const api = yield* JellyfinClient;
    return yield* Effect.tryPromise({
      try: () => fn(api),
      catch: (error) => {
        if (error instanceof Error) {
          return new JellyfinError({
            originalError: error,
            message: error.message || "Jellyfin API error",
          });
        } else {
          return new JellyfinError({
            originalError: error,
            message: "Jellyfin API error",
          });
        }
      },
    });
  });

  export const getUsers = Effect.gen(function* () {
    const response = yield* use((api) => getUserApi(api).getUsers());
    return response.data;
  });

  export const createUser = (params: {
    username: string;
    password?: string | null;
    id: string;
  }) =>
    Effect.gen(function* () {
      const response = yield* use((api) =>
        getUserApi(api).createUserByName({
          createUserByName: {
            Name: params.username,
            Password: params.password ?? undefined,
          },
        }),
      ).pipe(
        Effect.mapError((e) =>
          JellyfinError.make({
            message: "Error creating Jellyfin User: " + e.message,
            originalError: e,
          }),
        ),
      );

      yield* Effect.log("User created", {
        jellyfinId: response.data.Id,
        systemId: params.id,
      });
      if (!response.data.Id) {
        return yield* new JellyfinError({
          message: "Jellyfin User ID not found",
          originalError: null,
        });
      }

      const db = yield* Drizzle;
      yield* db.insert(schema.jellyfinUsers).values({
        id: params.id,
        jellyfinId: response.data.Id,
      });
      return response.data;
    });
}
