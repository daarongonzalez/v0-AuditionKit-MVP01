import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import type { RecordingState } from "@shared/schema";

interface StatusBadgeProps {
  state: RecordingState;
}

export function StatusBadge({ state }: StatusBadgeProps) {
  const getStatusConfig = () => {
    switch (state) {
      case "recording":
        return {
          label: "Recording",
          variant: "destructive" as const,
          showPulse: true,
        };
      case "paused":
        return {
          label: "Paused",
          variant: "secondary" as const,
          showPulse: false,
        };
      case "processing":
        return {
          label: "Processing",
          variant: "secondary" as const,
          showSpinner: true,
        };
      case "preview":
        return {
          label: "Preview",
          variant: "outline" as const,
          showPulse: false,
        };
      default:
        return {
          label: "Ready",
          variant: "outline" as const,
          showPulse: false,
        };
    }
  };

  const config = getStatusConfig();

  return (
    <Badge
      variant={config.variant}
      className="gap-1.5 font-medium"
      data-testid="badge-recording-status"
    >
      {config.showPulse && (
        <span className="relative flex h-2 w-2">
          <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-destructive-foreground opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-destructive-foreground" />
        </span>
      )}
      {config.showSpinner && <Loader2 className="h-3 w-3 animate-spin" />}
      {config.label}
    </Badge>
  );
}
