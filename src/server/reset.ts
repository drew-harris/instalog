import Elysia from "elysia";
import { Effect } from "effect";
import { Instant } from "@/lib/instant";
import { runEffect } from "@/runtime";

export const resetRoutes = new Elysia({ prefix: "/reset" }).delete("/", () =>
  runEffect(
    Effect.gen(function* () {
      // Query all logs and projects
      const { logs, projects } = yield* Instant.use((db) =>
        db.query({ logs: {}, projects: {} }),
      );

      // Delete all logs and projects
      yield* Instant.use((db) => {
        const deleteTxs = [
          ...logs.map((log) => db.tx.logs[log.id]!.delete()),
          ...projects.map((project) => db.tx.projects[project.id]!.delete()),
        ];

        if (deleteTxs.length === 0) {
          return Promise.resolve({ status: "nothing_to_delete" });
        }

        return db.transact(deleteTxs);
      });

      return {
        success: true,
        deleted: {
          logs: logs.length,
          projects: projects.length,
        },
      };
    }),
  ),
);
