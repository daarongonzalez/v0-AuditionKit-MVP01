import { Pause, Play, Download, Upload, RotateCcw } from "lucide-react";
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
    <div className="flex flex-col items-center gap-6 p-8">
      <div className="flex items-center gap-4">
        {isIdle && (
          <Button
            onClick={onStart}
            className="font-mono px-8"
            data-testid="button-start-recording"
          >
            Record
          </Button>
        )}

        {isRecording && (
          <>
            <Button 
              onClick={onPause} 
              variant="secondary" 
              className="font-mono px-6"
              data-testid="button-pause-resume"
            >
              Pause
            </Button>
            <Button
              onClick={onStop}
              className="font-mono px-8"
              data-testid="button-stop-recording"
            >
              Stop Recording
            </Button>
          </>
        )}

        {isPaused && (
          <>
            <Button 
              onClick={onResume} 
              variant="secondary" 
              className="font-mono px-6"
              data-testid="button-pause-resume"
            >
              Resume
            </Button>
            <Button
              onClick={onStop}
              className="font-mono px-8"
              data-testid="button-stop-recording"
            >
              Stop Recording
            </Button>
          </>
        )}

        {isPreview && (
          <>
            <Button
              onClick={onReset}
              className="font-mono px-8"
              data-testid="button-record-again"
            >
              Record Again
            </Button>
            <Button
              variant="secondary"
              onClick={onDownload}
              className="font-mono gap-2"
              data-testid="button-download"
            >
              <Download className="h-4 w-4" />
              Download
            </Button>
            <Button
              variant="secondary"
              onClick={onUpload}
              disabled={isUploading}
              className="font-mono gap-2"
              data-testid="button-upload"
            >
              <Upload className="h-4 w-4" />
              {isUploading ? "Uploading..." : "Add to Timeline"}
            </Button>
          </>
        )}

        {isProcessing && (
          <p className="font-mono text-sm text-muted-foreground" data-testid="text-processing">
            Processing recording...
          </p>
        )}
      </div>

      <div className="flex flex-col items-center gap-1">
        <div
          className="font-mono text-3xl font-semibold tabular-nums"
          data-testid="text-recording-timer"
        >
          {formatTime(duration)}
        </div>
        {isPreview && recordedBlob && (
          <p className="font-mono text-xs text-muted-foreground" data-testid="text-file-size">
            {formatFileSize(recordedBlob.size)}
          </p>
        )}
      </div>

      <p className="font-mono text-sm text-muted-foreground text-center">
        Note: In order to use our audition environment,
        <br />
        you&apos;ll need to allow the needed permissions.
      </p>
    </div>
  );
}
