import { effectEden } from "@/lib/eden-effect";
import { treaty } from "@elysiajs/eden";
import type { App } from "./server";

const baseUrl =
  typeof window !== "undefined"
    ? window.location.origin
    : "http://localhost:3000";

const client = treaty<App>(baseUrl);

export const rawApi = client.api;

export const api = effectEden(client.api);

export { effectEden, fromEden } from "@/lib/eden-effect";
