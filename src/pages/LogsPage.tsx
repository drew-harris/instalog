import { useParams } from "react-router";
import { IconFileText } from "@tabler/icons-react";
import { Result, useAtomValue } from "@effect-atom/atom-react";
import { queryAtomFamily } from "@/lib/instant-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LogEntry } from "@/components/LogEntry";
import { EmptyState } from "@/components/EmptyState";

const projectLogsAtomFamily = queryAtomFamily((projectId: string) => ({
  logs: {
    $: {
      where: { "project.id": projectId },
      order: { timestamp: "desc" },
      limit: 100,
    },
  },
}));

const projectAtomFamily = queryAtomFamily((projectId: string) => ({
  projects: { $: { where: { id: projectId } } },
}));

export function LogsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const logsResult = useAtomValue(projectLogsAtomFamily(projectId!));
  const projectResult = useAtomValue(projectAtomFamily(projectId!));

  const projectName = Result.isSuccess(projectResult)
    ? projectResult.value.projects[0]?.name
    : undefined;

  if (!projectId) {
    return <div>Project not found</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Logs</h1>
        <p className="text-muted-foreground mt-1">
          {projectName
            ? `Viewing logs for ${projectName}`
            : "Real-time log stream"}
        </p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <IconFileText className="size-4" />
            Recent Logs
          </CardTitle>
        </CardHeader>
        <CardContent>
          {Result.builder(logsResult)
            .onError((error) => (
              <div className="text-sm text-destructive">
                Error loading logs: {error.message}
              </div>
            ))
            .onWaiting(() => (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="animate-pulse border-b border-border pb-3"
                  >
                    <div className="h-3 bg-muted rounded w-32 mb-2" />
                    <div className="h-4 bg-muted rounded w-3/4" />
                  </div>
                ))}
              </div>
            ))
            .onSuccess(({ logs }) =>
              logs.length === 0 ? (
                <EmptyState
                  icon={IconFileText}
                  title="No logs yet"
                  description="Logs will appear here when you start sending them via the API. Check the Settings page for your API key and usage instructions."
                />
              ) : (
                <div className="divide-y divide-border">
                  {logs.map((log) => (
                    <LogEntry
                      key={log.id}
                      timestamp={log.timestamp}
                      message={log.message}
                      metadata={log.metadata as Record<string, unknown> | null}
                    />
                  ))}
                </div>
              ),
            )
            .render()}
        </CardContent>
      </Card>
    </div>
  );
}
