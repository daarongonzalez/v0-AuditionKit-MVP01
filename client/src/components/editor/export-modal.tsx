import { Download, X, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ExportJob } from "@shared/schema";

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  exportJob: ExportJob | null;
  onDownload: () => void;
  onCancel: () => void;
}

export function ExportModal({
  isOpen,
  onClose,
  exportJob,
  onDownload,
  onCancel,
}: ExportModalProps) {
  const getStatusInfo = () => {
    if (!exportJob) {
      return {
        icon: <Loader2 className="h-12 w-12 animate-spin text-primary" />,
        title: "Preparing Export",
        description: "Setting up your video export...",
      };
    }

    switch (exportJob.status) {
      case "pending":
        return {
          icon: <Loader2 className="h-12 w-12 animate-spin text-primary" />,
          title: "Queued for Export",
          description: "Your video is in the render queue...",
        };
      case "processing":
        return {
          icon: <Loader2 className="h-12 w-12 animate-spin text-primary" />,
          title: "Rendering Video",
          description: `Processing your video... ${exportJob.progress}% complete`,
        };
      case "completed":
        return {
          icon: <CheckCircle2 className="h-12 w-12 text-green-500" />,
          title: "Export Complete",
          description: "Your video is ready to download!",
        };
      case "failed":
        return {
          icon: <AlertCircle className="h-12 w-12 text-destructive" />,
          title: "Export Failed",
          description: exportJob.error || "An error occurred during export. Please try again.",
        };
      default:
        return {
          icon: <Loader2 className="h-12 w-12 animate-spin text-primary" />,
          title: "Processing",
          description: "Please wait...",
        };
    }
  };

  const statusInfo = getStatusInfo();
  const isProcessing = exportJob?.status === "pending" || exportJob?.status === "processing";
  const isCompleted = exportJob?.status === "completed";
  const isFailed = exportJob?.status === "failed";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle data-testid="text-export-title">{statusInfo.title}</DialogTitle>
          <DialogDescription data-testid="text-export-description">
            {statusInfo.description}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center py-8 space-y-6">
          <div data-testid="icon-export-status">
            {statusInfo.icon}
          </div>

          {isProcessing && (
            <div className="w-full space-y-2">
              <Progress value={exportJob?.progress ?? 0} className="w-full" data-testid="progress-export" />
              <p className="text-xs text-center text-muted-foreground font-mono">
                {exportJob?.progress ?? 0}%
              </p>
            </div>
          )}

          <div className="flex gap-3 w-full">
            {isProcessing && (
              <Button
                variant="outline"
                onClick={onCancel}
                className="flex-1"
                data-testid="button-cancel-export"
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            )}

            {isCompleted && (
              <Button
                onClick={onDownload}
                className="flex-1"
                data-testid="button-download-export"
              >
                <Download className="h-4 w-4 mr-2" />
                Download MP4
              </Button>
            )}

            {isFailed && (
              <Button
                variant="outline"
                onClick={onClose}
                className="flex-1"
                data-testid="button-close-export"
              >
                Close
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
