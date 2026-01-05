import { serve } from "bun";
import index from "./index.html";
import { Log } from "./logging";
import { app } from "./server";
import { runtime } from "./runtime";

const server = serve({
  routes: {
    "/api/*": (req) => {
      return app.handle(req);
    },
    "/*": index,
  },

  development: process.env.NODE_ENV !== "production" && {
    hmr: true,
    console: true,
  },
});

// Graceful shutdown - dispose Effect runtime
const shutdown = async () => {
  Log.info("Shutting down...");
  await runtime.dispose();
  process.exit(0);
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

Log.info({ port: server.port }, `Server running`);
