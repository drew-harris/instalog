import { cn } from "@/utils/cn";

interface LogEntryProps {
  timestamp: number;
  message: string;
  metadata?: Record<string, unknown> | null;
  className?: string;
}

export function LogEntry({
  timestamp,
  message,
  metadata,
  className,
}: LogEntryProps) {
  const formattedTime = new Date(timestamp).toLocaleString();

  return (
    <div
      className={cn(
        "flex flex-col gap-1 py-3 border-b border-border last:border-b-0",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground font-mono shrink-0">
          {formattedTime}
        </span>
      </div>
      <div className="text-sm font-mono">{message}</div>
      {metadata && Object.keys(metadata).length > 0 && (
        <div className="text-xs text-muted-foreground font-mono mt-1">
          {Object.entries(metadata).map(([key, value]) => (
            <span key={key} className="mr-3">
              <span className="text-primary">{key}</span>
              <span className="text-muted-foreground">=</span>
              <span>{String(value)}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
