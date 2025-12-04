import { useRef, useState, useEffect } from "react";
import { ZoomIn, ZoomOut, Play, Pause, SkipBack, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { formatTime } from "@/lib/format-time";
import type { Clip, TimelineClip } from "@shared/schema";

interface TimelineEditorProps {
  clips: Clip[];
  timelineClips: TimelineClip[];
  selectedClipId: string | null;
  currentTime: number;
  isPlaying: boolean;
  onSelectClip: (clipId: string | null) => void;
  onSeek: (time: number) => void;
  onPlayPause: () => void;
  onReorderClips: (clipId: string, newOrder: number) => void;
}

export function TimelineEditor({
  clips,
  timelineClips,
  selectedClipId,
  currentTime,
  isPlaying,
  onSelectClip,
  onSeek,
  onPlayPause,
  onReorderClips,
}: TimelineEditorProps) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const totalDuration = timelineClips.reduce((sum, clip) => {
    return Math.max(sum, clip.timelineEnd);
  }, 0);

  const pixelsPerSecond = zoom / 10;
  const timelineWidth = Math.max(totalDuration * pixelsPerSecond, 800);

  const generateTimeMarkers = () => {
    const markers = [];
    const step = zoom > 80 ? 1 : zoom > 40 ? 5 : 10;
    const maxTime = Math.max(totalDuration + 10, 60);

    for (let i = 0; i <= maxTime; i += step) {
      markers.push(i);
    }
    return markers;
  };

  const handleTimelineClick = (e: React.MouseEvent) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left + timelineRef.current.scrollLeft;
    const time = x / pixelsPerSecond;
    onSeek(Math.max(0, Math.min(time, totalDuration)));
  };

  const handleClipClick = (e: React.MouseEvent, clipId: string) => {
    e.stopPropagation();
    onSelectClip(clipId);
  };

  const handleDragStart = (e: React.DragEvent, clip: TimelineClip) => {
    e.dataTransfer.setData("clipId", clip.id);
    setIsDragging(true);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetOrder: number) => {
    e.preventDefault();
    const clipId = e.dataTransfer.getData("clipId");
    if (clipId) {
      onReorderClips(clipId, targetOrder);
    }
    setIsDragging(false);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => onSeek(0)}
            data-testid="button-skip-start"
          >
            <SkipBack className="h-4 w-4" />
          </Button>
          <Button
            variant="default"
            size="icon"
            onClick={onPlayPause}
            data-testid="button-timeline-play"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => onSeek(totalDuration)}
            data-testid="button-skip-end"
          >
            <SkipForward className="h-4 w-4" />
          </Button>
          <span className="text-sm font-mono ml-2" data-testid="text-timeline-time">
            {formatTime(currentTime)} / {formatTime(totalDuration)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setZoom(Math.max(10, zoom - 10))}
            data-testid="button-zoom-out"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Slider
            value={[zoom]}
            min={10}
            max={100}
            step={10}
            onValueChange={(v) => setZoom(v[0])}
            className="w-24"
            data-testid="slider-zoom"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setZoom(Math.min(100, zoom + 10))}
            data-testid="button-zoom-in"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div
        ref={timelineRef}
        className="flex-1 overflow-x-auto overflow-y-hidden relative"
        onClick={handleTimelineClick}
        data-testid="container-timeline"
      >
        <div style={{ width: timelineWidth, minHeight: "100%" }} className="relative">
          <div className="h-8 border-b bg-muted/50 flex items-end">
            {generateTimeMarkers().map((time) => (
              <div
                key={time}
                className="absolute bottom-0 flex flex-col items-center"
                style={{ left: time * pixelsPerSecond }}
              >
                <span className="text-xs font-mono text-muted-foreground mb-1">
                  {formatTime(time)}
                </span>
                <div className="w-px h-2 bg-border" />
              </div>
            ))}
          </div>

          <div className="relative h-20 bg-muted/30 border-b">
            {timelineClips.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-sm text-muted-foreground" data-testid="text-empty-timeline">
                  Add clips from the library to build your timeline
                </p>
              </div>
            ) : (
              timelineClips.map((clip, index) => {
                const clipWidth = (clip.end - clip.start) * pixelsPerSecond;
                const clipLeft = clip.timelineStart * pixelsPerSecond;

                return (
                  <div
                    key={clip.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, clip)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, index)}
                    onDragEnd={handleDragEnd}
                    onClick={(e) => handleClipClick(e, clip.id)}
                    className={`absolute top-2 h-16 rounded-md cursor-pointer transition-all ${
                      selectedClipId === clip.id
                        ? "ring-2 ring-primary ring-offset-1"
                        : "hover-elevate"
                    } ${isDragging ? "opacity-50" : ""}`}
                    style={{
                      left: clipLeft,
                      width: Math.max(clipWidth, 40),
                      background: `linear-gradient(135deg, hsl(var(--primary) / 0.8), hsl(var(--primary) / 0.6))`,
                    }}
                    data-testid={`timeline-clip-${clip.id}`}
                  >
                    <div className="p-2 h-full flex flex-col justify-between overflow-hidden">
                      <span className="text-xs font-medium text-primary-foreground truncate">
                        {clip.name}
                      </span>
                      <span className="text-xs font-mono text-primary-foreground/80">
                        {formatTime(clip.end - clip.start)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div
            className="absolute top-0 bottom-0 w-0.5 bg-destructive z-10 pointer-events-none"
            style={{ left: currentTime * pixelsPerSecond }}
            data-testid="timeline-playhead"
          >
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-destructive rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
