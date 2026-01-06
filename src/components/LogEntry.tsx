import { cn } from "@/utils/cn";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { IconChevronRight } from "@tabler/icons-react";

type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

interface LogEntryProps {
  timestamp: number;
  message: string;
  level?: LogLevel | string;
  metadata?: Record<string, unknown> | null;
  className?: string;
}

const levelStyles: Record<LogLevel, { badge: string; border: string }> = {
  debug: {
    badge: "bg-zinc-500/20 text-zinc-400",
    border: "border-l-zinc-500",
  },
  info: {
    badge: "bg-blue-500/20 text-blue-400",
    border: "border-l-blue-500",
  },
  warn: {
    badge: "bg-yellow-500/20 text-yellow-400",
    border: "border-l-yellow-500",
  },
  error: {
    badge: "bg-red-500/20 text-red-400",
    border: "border-l-red-500",
  },
  fatal: {
    badge: "bg-red-600/30 text-red-300",
    border: "border-l-red-600",
  },
};

export function LogEntry({
  timestamp,
  message,
  level,
  metadata,
  className,
}: LogEntryProps) {
  const formattedTime = new Date(timestamp).toLocaleString();
  const hasMetadata = metadata && Object.keys(metadata).length > 0;
  const normalizedLevel = level?.toLowerCase() as LogLevel | undefined;
  const styles = normalizedLevel ? levelStyles[normalizedLevel] : undefined;

  return (
    <div
      className={cn(
        "flex flex-col gap-1 py-3 border-b border-border last:border-b-0 border-l-2 pl-3",
        styles?.border ?? "border-l-transparent",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground font-mono shrink-0">
          {formattedTime}
        </span>
        {level && styles && (
          <span
            className={cn(
              "text-xs font-mono px-1.5 py-0.5 rounded uppercase",
              styles.badge
            )}
          >
            {level}
          </span>
        )}
      </div>
      <div className="text-sm font-mono">{message}</div>
      {hasMetadata && (
        <Collapsible>
          <CollapsibleTrigger className="mt-1 font-mono group">
            <IconChevronRight className="size-3 transition-transform duration-200 group-data-[state=open]:rotate-90" />
            <span>{Object.keys(metadata).length} metadata fields</span>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="mt-2 pl-4 border-l-2 border-border space-y-1">
              {Object.entries(metadata).map(([key, value]) => (
                <div key={key} className="text-xs font-mono">
                  <span className="text-primary">{key}</span>
                  <span className="text-muted-foreground">: </span>
                  <span className="text-foreground">
                    {typeof value === "object"
                      ? JSON.stringify(value, null, 2)
                      : String(value)}
                  </span>
                </div>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
}
