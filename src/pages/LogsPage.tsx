import { useState, useMemo } from "react";
import { useParams } from "react-router";
import { IconFileText, IconSearch, IconX, IconFilter } from "@tabler/icons-react";
import { Result, useAtomValue } from "@effect-atom/atom-react";
import { queryAtomFamily } from "@/lib/instant-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LogEntry } from "@/components/LogEntry";
import { EmptyState } from "@/components/EmptyState";
import { Input } from "@/components/ui/input";
import { cn } from "@/utils/cn";

const LOG_LEVELS = ["debug", "info", "warn", "error", "fatal"] as const;
type LogLevel = (typeof LOG_LEVELS)[number];

const levelColors: Record<LogLevel, { bg: string; text: string; border: string }> = {
  debug: { bg: "bg-zinc-500/20", text: "text-zinc-400", border: "border-zinc-500/50" },
  info: { bg: "bg-blue-500/20", text: "text-blue-400", border: "border-blue-500/50" },
  warn: { bg: "bg-yellow-500/20", text: "text-yellow-400", border: "border-yellow-500/50" },
  error: { bg: "bg-red-500/20", text: "text-red-400", border: "border-red-500/50" },
  fatal: { bg: "bg-red-600/30", text: "text-red-300", border: "border-red-600/50" },
};

// Deep search function that searches all fields in a log entry
function searchInValue(value: unknown, query: string): boolean {
  if (value === null || value === undefined) return false;
  
  if (typeof value === "string") {
    return value.toLowerCase().includes(query);
  }
  
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value).toLowerCase().includes(query);
  }
  
  if (Array.isArray(value)) {
    return value.some((item) => searchInValue(item, query));
  }
  
  if (typeof value === "object") {
    return Object.values(value).some((v) => searchInValue(v, query));
  }
  
  return false;
}

function searchLog(
  log: { message: string; timestamp: number; metadata?: Record<string, unknown> | null },
  query: string
): boolean {
  const lowerQuery = query.toLowerCase();
  
  // Search message
  if (log.message.toLowerCase().includes(lowerQuery)) return true;
  
  // Search formatted timestamp
  const formattedTime = new Date(log.timestamp).toLocaleString().toLowerCase();
  if (formattedTime.includes(lowerQuery)) return true;
  
  // Search all metadata fields recursively
  if (log.metadata && searchInValue(log.metadata, lowerQuery)) return true;
  
  return false;
}

const projectLogsAtomFamily = queryAtomFamily((projectId: string) => ({
  logs: {
    $: {
      where: { "project.id": projectId },
      order: { timestamp: "desc" },
      limit: 500, // Increased for client-side filtering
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

  // Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevels, setSelectedLevels] = useState<Set<LogLevel>>(new Set());

  const projectName = Result.isSuccess(projectResult)
    ? projectResult.value.projects[0]?.name
    : undefined;

  // Get all logs for filtering
  const allLogs = Result.isSuccess(logsResult) ? logsResult.value.logs : [];

  // Apply filters
  const filteredLogs = useMemo(() => {
    return allLogs.filter((log) => {
      const metadata = log.metadata as Record<string, unknown> | null;
      const level = (metadata?.level as string)?.toLowerCase() as LogLevel | undefined;

      // Level filter (if any levels selected)
      if (selectedLevels.size > 0) {
        if (!level || !selectedLevels.has(level)) return false;
      }

      // Search filter
      if (searchQuery.trim()) {
        if (!searchLog(log, searchQuery.trim())) return false;
      }

      return true;
    });
  }, [allLogs, selectedLevels, searchQuery]);

  // Toggle level selection
  const toggleLevel = (level: LogLevel) => {
    setSelectedLevels((prev) => {
      const next = new Set(prev);
      if (next.has(level)) {
        next.delete(level);
      } else {
        next.add(level);
      }
      return next;
    });
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery("");
    setSelectedLevels(new Set());
  };

  const hasActiveFilters = searchQuery.trim() !== "" || selectedLevels.size > 0;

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

      {/* Filters */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <IconFilter className="size-4" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Input */}
          <div className="relative">
            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search logs (message, metadata, timestamp...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-9"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <IconX className="size-4" />
              </button>
            )}
          </div>

          {/* Level Filter Pills */}
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-muted-foreground self-center mr-1">Level:</span>
            {LOG_LEVELS.map((level) => {
              const isSelected = selectedLevels.has(level);
              const colors = levelColors[level];
              return (
                <button
                  key={level}
                  onClick={() => toggleLevel(level)}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-mono uppercase transition-all border",
                    isSelected
                      ? cn(colors.bg, colors.text, colors.border)
                      : "bg-muted/30 text-muted-foreground border-transparent hover:bg-muted/50"
                  )}
                >
                  {level}
                </button>
              );
            })}
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-3 py-1 rounded-full text-xs font-mono text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
              >
                <IconX className="size-3" />
                Clear all
              </button>
            )}
          </div>

          {/* Filter Summary */}
          {Result.isSuccess(logsResult) && (
            <div className="text-xs text-muted-foreground">
              Showing {filteredLogs.length} of {allLogs.length} logs
              {hasActiveFilters && " (filtered)"}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Logs List */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <IconFileText className="size-4" />
            {hasActiveFilters ? "Filtered Logs" : "Recent Logs"}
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
            .onSuccess(() =>
              allLogs.length === 0 ? (
                <EmptyState
                  icon={IconFileText}
                  title="No logs yet"
                  description="Logs will appear here when you start sending them via the API. Check the Settings page for your API key and usage instructions."
                />
              ) : filteredLogs.length === 0 ? (
                <EmptyState
                  icon={IconSearch}
                  title="No matching logs"
                  description="Try adjusting your search query or level filters."
                />
              ) : (
                <div className="divide-y divide-border">
                  {filteredLogs.map((log) => {
                    const metadata = log.metadata as Record<string, unknown> | null;
                    const level = metadata?.level as string | undefined;
                    return (
                      <LogEntry
                        key={log.id}
                        timestamp={log.timestamp}
                        message={log.message}
                        level={level}
                        metadata={metadata}
                      />
                    );
                  })}
                </div>
              ),
            )
            .render()}
        </CardContent>
      </Card>
    </div>
  );
}
