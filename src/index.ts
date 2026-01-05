import { serve } from "bun";
import index from "./index.html";
import { Log } from "./logging";
import { app } from "./server";
import { runtime } from "./runtime";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { db } from "./db";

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

migrate(db, {
  migrationsFolder: "./drizzle",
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
