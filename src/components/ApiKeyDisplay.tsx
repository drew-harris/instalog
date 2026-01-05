import { useState } from "react";
import { IconCopy, IconCheck } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

interface ApiKeyDisplayProps {
  apiKey: string;
  className?: string;
}

export function ApiKeyDisplay({ apiKey, className }: ApiKeyDisplayProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-lg bg-muted/50 border border-border p-3",
        className,
      )}
    >
      <code className="flex-1 font-mono text-sm break-all">{apiKey}</code>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={handleCopy}
        className="shrink-0"
      >
        {copied ? (
          <IconCheck className="size-4 text-green-500" />
        ) : (
          <IconCopy className="size-4" />
        )}
      </Button>
    </div>
  );
}
