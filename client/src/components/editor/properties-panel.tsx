import { ArrowUp, ArrowDown, Scissors, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { formatTime, parseTimeToSeconds } from "@/lib/format-time";
import type { Clip } from "@shared/schema";

interface PropertiesPanelProps {
  clip: Clip | null;
  totalClips: number;
  onUpdateClip: (clipId: string, updates: Partial<Clip>) => void;
  onMoveUp: (clipId: string) => void;
  onMoveDown: (clipId: string) => void;
  onDeleteClip: (clipId: string) => void;
}

export function PropertiesPanel({
  clip,
  totalClips,
  onUpdateClip,
  onMoveUp,
  onMoveDown,
  onDeleteClip,
}: PropertiesPanelProps) {
  if (!clip) {
    return (
      <div className="flex flex-col h-full">
        <div className="p-4 border-b">
          <h2 className="text-lg font-medium" data-testid="text-properties-header">Properties</h2>
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          <p className="text-sm text-muted-foreground text-center" data-testid="text-no-selection">
            Select a clip from the timeline to edit its properties
          </p>
        </div>
      </div>
    );
  }

  const handleStartChange = (value: string) => {
    const seconds = parseTimeToSeconds(value);
    if (!isNaN(seconds) && seconds >= 0 && seconds < clip.end) {
      onUpdateClip(clip.id, { start: seconds });
    }
  };

  const handleEndChange = (value: string) => {
    const seconds = parseTimeToSeconds(value);
    if (!isNaN(seconds) && seconds > clip.start && seconds <= clip.duration) {
      onUpdateClip(clip.id, { end: seconds });
    }
  };

  const handleNameChange = (value: string) => {
    onUpdateClip(clip.id, { name: value });
  };

  const canMoveUp = clip.order > 0;
  const canMoveDown = clip.order < totalClips - 1;

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <h2 className="text-lg font-medium" data-testid="text-properties-header">Properties</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Edit clip settings
        </p>
      </div>

      <div className="flex-1 p-4 space-y-6 overflow-y-auto">
        <div className="space-y-3">
          <h3 className="text-sm font-medium">Clip Details</h3>
          <div className="space-y-2">
            <Label htmlFor="clip-name" className="text-xs">Name</Label>
            <Input
              id="clip-name"
              value={clip.name}
              onChange={(e) => handleNameChange(e.target.value)}
              data-testid="input-clip-name"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="text-xs text-muted-foreground">
              <span className="block font-medium">Original Duration</span>
              <span className="font-mono">{formatTime(clip.duration)}</span>
            </div>
            <div className="text-xs text-muted-foreground">
              <span className="block font-medium">Trimmed Duration</span>
              <span className="font-mono">{formatTime(clip.end - clip.start)}</span>
            </div>
          </div>
        </div>

        <Separator />

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Scissors className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-sm font-medium">Trim</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="trim-start" className="text-xs">Start</Label>
              <Input
                id="trim-start"
                type="text"
                value={formatTime(clip.start)}
                onChange={(e) => handleStartChange(e.target.value)}
                className="font-mono text-sm"
                placeholder="00:00"
                data-testid="input-trim-start"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="trim-end" className="text-xs">End</Label>
              <Input
                id="trim-end"
                type="text"
                value={formatTime(clip.end)}
                onChange={(e) => handleEndChange(e.target.value)}
                className="font-mono text-sm"
                placeholder="00:00"
                data-testid="input-trim-end"
              />
            </div>
          </div>
        </div>

        <Separator />

        <div className="space-y-3">
          <h3 className="text-sm font-medium">Reorder</h3>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onMoveUp(clip.id)}
              disabled={!canMoveUp}
              className="flex-1 gap-2"
              data-testid="button-move-up"
            >
              <ArrowUp className="h-4 w-4" />
              Move Up
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onMoveDown(clip.id)}
              disabled={!canMoveDown}
              className="flex-1 gap-2"
              data-testid="button-move-down"
            >
              <ArrowDown className="h-4 w-4" />
              Move Down
            </Button>
          </div>
        </div>

        <Separator />

        <div className="space-y-3">
          <h3 className="text-sm font-medium">Actions</h3>
          <Button
            variant="destructive"
            className="w-full gap-2"
            onClick={() => onDeleteClip(clip.id)}
            data-testid="button-delete-from-timeline"
          >
            <Trash2 className="h-4 w-4" />
            Remove from Timeline
          </Button>
        </div>
      </div>
    </div>
  );
}
