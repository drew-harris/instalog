import { Elysia } from "elysia";
import { Effect, Layer } from "effect";
import { User, Session, makeAuthLayer } from "@/lib/Auth";
import { runEffectWithAuth } from "@/runtime";

// Effect program that requires authenticated User and Session
const getMe = Effect.gen(function* () {
  const user = yield* User;
  return user;
});

export const meRoute = new Elysia()
  .derive(({ headers }) => ({
    authLayer: makeAuthLayer(headers),
  }))
  .get("/me", ({ authLayer }) => runEffectWithAuth(getMe, authLayer));
