import { useState } from "react";
import { MoreVertical, Trash2, Edit2, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatTimeShort, formatFileSize } from "@/lib/format-time";
import type { Clip } from "@shared/schema";

interface ClipLibraryProps {
  clips: Clip[];
  selectedClipId: string | null;
  onSelectClip: (clipId: string) => void;
  onDeleteClip: (clipId: string) => void;
  onRenameClip: (clipId: string, newName: string) => void;
  onAddToTimeline: (clipId: string) => void;
}

export function ClipLibrary({
  clips,
  selectedClipId,
  onSelectClip,
  onDeleteClip,
  onRenameClip,
  onAddToTimeline,
}: ClipLibraryProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  const handleStartEdit = (clip: Clip) => {
    setEditingId(clip.id);
    setEditValue(clip.name);
  };

  const handleSaveEdit = (clipId: string) => {
    if (editValue.trim()) {
      onRenameClip(clipId, editValue.trim());
    }
    setEditingId(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent, clipId: string) => {
    if (e.key === "Enter") {
      handleSaveEdit(clipId);
    } else if (e.key === "Escape") {
      setEditingId(null);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <h2 className="text-lg font-medium" data-testid="text-clips-header">Clips Library</h2>
        <p className="text-xs text-muted-foreground mt-1">
          {clips.length} clip{clips.length !== 1 ? "s" : ""}
        </p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          {clips.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground" data-testid="text-no-clips">
                No clips yet. Record a video to get started.
              </p>
            </div>
          ) : (
            clips.map((clip) => (
              <Card
                key={clip.id}
                className={`p-3 cursor-pointer transition-colors ${
                  selectedClipId === clip.id
                    ? "border-primary bg-accent"
                    : "hover-elevate"
                }`}
                onClick={() => onSelectClip(clip.id)}
                data-testid={`card-clip-${clip.id}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 cursor-grab">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="aspect-video bg-muted rounded overflow-hidden mb-2">
                      {clip.thumbnailUrl ? (
                        <img
                          src={clip.thumbnailUrl}
                          alt={clip.name}
                          className="w-full h-full object-cover"
                        />
                      ) : clip.localBlobUrl || clip.fileUrl ? (
                        <video
                          src={clip.localBlobUrl || clip.fileUrl}
                          className="w-full h-full object-cover"
                          muted
                          preload="metadata"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-xs text-muted-foreground">No preview</span>
                        </div>
                      )}
                    </div>

                    {editingId === clip.id ? (
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={() => handleSaveEdit(clip.id)}
                        onKeyDown={(e) => handleKeyDown(e, clip.id)}
                        className="w-full px-2 py-1 text-sm border rounded bg-background"
                        autoFocus
                        data-testid={`input-clip-name-${clip.id}`}
                      />
                    ) : (
                      <p
                        className="text-sm font-medium truncate"
                        data-testid={`text-clip-name-${clip.id}`}
                      >
                        {clip.name}
                      </p>
                    )}

                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-xs font-mono">
                        {formatTimeShort(clip.duration)}
                      </Badge>
                      {clip.size && (
                        <span className="text-xs text-muted-foreground">
                          {formatFileSize(clip.size)}
                        </span>
                      )}
                    </div>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 flex-shrink-0"
                        onClick={(e) => e.stopPropagation()}
                        data-testid={`button-clip-menu-${clip.id}`}
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddToTimeline(clip.id);
                        }}
                        data-testid={`menu-add-timeline-${clip.id}`}
                      >
                        Add to Timeline
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartEdit(clip);
                        }}
                        data-testid={`menu-rename-${clip.id}`}
                      >
                        <Edit2 className="h-4 w-4 mr-2" />
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteClip(clip.id);
                        }}
                        data-testid={`menu-delete-${clip.id}`}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </Card>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
