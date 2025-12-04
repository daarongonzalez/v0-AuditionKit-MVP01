import { useState } from "react";
import { ArrowUp, ArrowDown, Trash2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatTimeShort } from "@/lib/format-time";
import { cn } from "@/lib/utils";
import type { Clip } from "@shared/schema";

interface ClipLibraryProps {
  clips: Clip[];
  selectedClipId: string | null;
  onSelectClip: (clipId: string) => void;
  onDeleteClip: (clipId: string) => void;
  onRenameClip: (clipId: string, newName: string) => void;
  onAddToTimeline: (clipId: string) => void;
  onMoveUp?: (clipId: string) => void;
  onMoveDown?: (clipId: string) => void;
  onDownload?: (clipId: string) => void;
}

export function ClipLibrary({
  clips,
  selectedClipId,
  onSelectClip,
  onDeleteClip,
  onAddToTimeline,
  onMoveUp,
  onMoveDown,
  onDownload,
}: ClipLibraryProps) {
  const handleDownload = (clip: Clip) => {
    if (clip.fileUrl || clip.localBlobUrl) {
      const a = document.createElement("a");
      a.href = clip.localBlobUrl || clip.fileUrl || "";
      a.download = `${clip.name}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <h3 className="font-mono text-sm font-medium" data-testid="text-clips-header">
          Your Clips
        </h3>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          {clips.length === 0 ? (
            <div className="text-center py-8">
              <p className="font-mono text-sm text-muted-foreground" data-testid="text-no-clips">
                No recordings yet. Record some clips first!
              </p>
              <Button asChild className="font-mono mt-4">
                <a href="/">Go to Recorder</a>
              </Button>
            </div>
          ) : (
            clips.map((clip, index) => (
              <div
                key={clip.id}
                className={cn(
                  "p-3 rounded-lg border cursor-pointer transition-colors",
                  selectedClipId === clip.id
                    ? "border-primary bg-primary/10"
                    : "border-border bg-muted/20 hover:bg-muted/40"
                )}
                onClick={() => onSelectClip(clip.id)}
                data-testid={`card-clip-${clip.id}`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <p
                      className="font-mono text-sm font-medium truncate"
                      data-testid={`text-clip-name-${clip.id}`}
                    >
                      {clip.name}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {formatTimeShort(clip.duration)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveUp?.(clip.id);
                      }}
                      disabled={index === 0}
                      data-testid={`button-move-up-${clip.id}`}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveDown?.(clip.id);
                      }}
                      disabled={index === clips.length - 1}
                      data-testid={`button-move-down-${clip.id}`}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-1 mt-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 text-xs font-mono"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownload(clip);
                    }}
                    data-testid={`button-download-${clip.id}`}
                  >
                    <Download className="h-3 w-3 mr-1" />
                    Download
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 text-xs font-mono text-destructive hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteClip(clip.id);
                    }}
                    data-testid={`button-delete-${clip.id}`}
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
