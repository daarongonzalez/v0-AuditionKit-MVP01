import { Circle, Square, Pause, Play, Download, Upload, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatTime, formatFileSize } from "@/lib/format-time";
import type { RecordingState } from "@shared/schema";

interface RecordingControlsProps {
  state: RecordingState;
  duration: number;
  recordedBlob: Blob | null;
  onStart: () => void;
  onStop: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onDownload: () => void;
  onUpload: () => void;
  isUploading?: boolean;
}

export function RecordingControls({
  state,
  duration,
  recordedBlob,
  onStart,
  onStop,
  onPause,
  onResume,
  onReset,
  onDownload,
  onUpload,
  isUploading = false,
}: RecordingControlsProps) {
  const isIdle = state === "idle";
  const isRecording = state === "recording";
  const isPaused = state === "paused";
  const isPreview = state === "preview";
  const isProcessing = state === "processing";

  return (
    <div className="flex flex-col items-center gap-6 p-6 bg-background border-t">
      <div className="flex items-center justify-center gap-4">
        {isIdle && (
          <Button
            size="lg"
            onClick={onStart}
            className="h-20 w-20 rounded-full relative"
            data-testid="button-start-recording"
          >
            <span className="absolute inset-0 flex items-center justify-center">
              <Circle className="h-8 w-8 fill-current" />
            </span>
          </Button>
        )}

        {(isRecording || isPaused) && (
          <>
            <Button
              variant="outline"
              size="icon"
              onClick={isPaused ? onResume : onPause}
              className="h-12 w-12 rounded-full"
              data-testid="button-pause-resume"
            >
              {isPaused ? (
                <Play className="h-5 w-5" />
              ) : (
                <Pause className="h-5 w-5" />
              )}
            </Button>

            <Button
              size="lg"
              onClick={onStop}
              className="h-20 w-20 rounded-full relative"
              variant="destructive"
              data-testid="button-stop-recording"
            >
              {isRecording && (
                <span className="absolute inset-0 rounded-full animate-pulse-ring bg-destructive" />
              )}
              <span className="absolute inset-0 flex items-center justify-center">
                <Square className="h-8 w-8 fill-current" />
              </span>
            </Button>
          </>
        )}

        {isPreview && (
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={onReset}
              className="gap-2"
              data-testid="button-record-again"
            >
              <RotateCcw className="h-4 w-4" />
              Record Again
            </Button>

            <Button
              variant="secondary"
              onClick={onDownload}
              className="gap-2"
              data-testid="button-download"
            >
              <Download className="h-4 w-4" />
              Download
            </Button>

            <Button
              onClick={onUpload}
              disabled={isUploading}
              className="gap-2"
              data-testid="button-upload"
            >
              <Upload className="h-4 w-4" />
              {isUploading ? "Uploading..." : "Add to Timeline"}
            </Button>
          </div>
        )}

        {isProcessing && (
          <div className="text-muted-foreground text-sm" data-testid="text-processing">
            Processing recording...
          </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-1">
        <div 
          className="text-3xl font-mono font-semibold tabular-nums"
          data-testid="text-recording-timer"
        >
          {formatTime(duration)}
        </div>
        {isPreview && recordedBlob && (
          <div className="text-xs text-muted-foreground" data-testid="text-file-size">
            {formatFileSize(recordedBlob.size)}
          </div>
        )}
      </div>
    </div>
  );
}
