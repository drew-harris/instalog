import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Atom, Result, useAtomValue, useAtomSet } from "@effect-atom/atom-react";
import { queryAtom } from "@/lib/instant-client";
import { api } from "@/client";
import { Effect } from "effect";

const logsAtom = queryAtom({
  logs: {
    $: { order: { timestamp: "desc" }, limit: 50 },
    project: {},
  },
});

// Query for the first available project to get its API key
const projectsAtom = queryAtom({
  projects: { $: { limit: 1 } },
});

// Mutation atom that calls the Elysia ingest endpoint
const createLogAtom = Atom.fn(
  Effect.fnUntraced(function* (args: { message: string; apiKey: string }) {
    return yield* api.ingest.post(
      { message: args.message },
      { headers: { "x-api-key": args.apiKey } },
    );
  }),
);

export function LogsDashboard() {
  const logsResult = useAtomValue(logsAtom);
  const projectsResult = useAtomValue(projectsAtom);
  const createLog = useAtomSet(createLogAtom);

  const apiKey = Result.isSuccess(projectsResult)
    ? projectsResult.value.projects[0]?.apiKey
    : undefined;

  const handleAddLog = () => {
    if (!apiKey) {
      alert("No project found - create a project first");
      return;
    }
    createLog({ message: `Test log at ${new Date().toISOString()}`, apiKey });
  };

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle>Logs</CardTitle>
        <Button onClick={handleAddLog} disabled={!apiKey}>
          Add Log
        </Button>
      </CardHeader>
      <CardContent>
        {Result.builder(logsResult)
          .onError((error) => (
            <div className="text-sm text-red-500">Error: {error.message}</div>
          ))
          .onWaiting(() => (
            <div className="text-sm text-muted-foreground">Loading logs...</div>
          ))
          .onSuccess(({ logs }) => (
            <div className="flex flex-col gap-2">
              {logs.length === 0 ? (
                <div className="text-muted-foreground">No logs yet</div>
              ) : (
                logs.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-col gap-1 border-b border-border pb-2 last:border-b-0"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                      {log.project && (
                        <Badge variant="outline">{log.project.name}</Badge>
                      )}
                    </div>
                    <div className="text-sm">{log.message}</div>
                  </div>
                ))
              )}
            </div>
          ))
          .render()}
      </CardContent>
    </Card>
  );
}
