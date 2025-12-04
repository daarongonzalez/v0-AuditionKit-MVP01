import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Film, Loader2 } from "lucide-react";
import { Header } from "@/components/recording/header";
import { ClipLibrary } from "@/components/editor/clip-library";
import { TimelineEditor } from "@/components/editor/timeline-editor";
import { PropertiesPanel } from "@/components/editor/properties-panel";
import { ExportModal } from "@/components/editor/export-modal";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Clip, TimelineClip, ExportJob, Project } from "@shared/schema";

const TIMELINE_STORAGE_KEY = "auditionkit-timeline";

export default function VideoEditor() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);
  const [timelineClipIds, setTimelineClipIds] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(TIMELINE_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportJob, setExportJob] = useState<ExportJob | null>(null);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    localStorage.setItem(TIMELINE_STORAGE_KEY, JSON.stringify(timelineClipIds));
  }, [timelineClipIds]);

  const { data: clipsData, isLoading: clipsLoading } = useQuery<{ clips: Clip[] }>({
    queryKey: ["/api/clips"],
  });

  const clips = clipsData?.clips ?? [];

  useEffect(() => {
    if (clips.length > 0 && timelineClipIds.length > 0) {
      const validIds = timelineClipIds.filter(id => clips.some(c => c.id === id));
      if (validIds.length !== timelineClipIds.length) {
        setTimelineClipIds(validIds);
      }
    }
  }, [clips, timelineClipIds]);

  const timelineClips: TimelineClip[] = useMemo(() => {
    let position = 0;
    return timelineClipIds
      .map((id, index) => {
        const clip = clips.find((c) => c.id === id);
        if (!clip) return null;
        
        const duration = clip.end - clip.start;
        const timelineClip: TimelineClip = {
          ...clip,
          order: index,
          timelineStart: position,
          timelineEnd: position + duration,
        };
        position += duration;
        return timelineClip;
      })
      .filter((c): c is TimelineClip => c !== null);
  }, [clips, timelineClipIds]);

  const selectedClip = clips.find((c) => c.id === selectedClipId) || null;

  const createProjectMutation = useMutation({
    mutationFn: async (data: { name: string }) => {
      const response = await apiRequest("POST", "/api/projects", data);
      return response as { project: Project };
    },
    onSuccess: (data) => {
      setCurrentProjectId(data.project.id);
    },
    onError: () => {
      toast({
        title: "Project creation failed",
        description: "Failed to create project. Please try again.",
        variant: "destructive",
      });
    },
  });

  const startExportMutation = useMutation({
    mutationFn: async (projectId: string) => {
      const response = await apiRequest("POST", "/api/exports", { projectId });
      return response as { job: ExportJob };
    },
    onSuccess: (data) => {
      setExportJob(data.job);
      startPolling(data.job.id);
    },
    onError: () => {
      toast({
        title: "Export failed",
        description: "Failed to start export. Please try again.",
        variant: "destructive",
      });
      setShowExportModal(false);
    },
  });

  const startPolling = useCallback((jobId: string) => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
    }

    pollIntervalRef.current = setInterval(async () => {
      try {
        const response = await fetch(`/api/exports/${jobId}`);
        if (!response.ok) throw new Error("Failed to fetch export status");
        
        const data = await response.json();
        setExportJob(data.job);

        if (data.job.status === "completed" || data.job.status === "failed") {
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
            pollIntervalRef.current = null;
          }
        }
      } catch {
        console.error("Error polling export status");
      }
    }, 1000);
  }, []);

  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, []);

  const deleteMutation = useMutation({
    mutationFn: async (clipId: string) => {
      return apiRequest("DELETE", `/api/clips/${clipId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clips"] });
      toast({
        title: "Clip deleted",
        description: "The clip has been removed from your library.",
      });
    },
    onError: () => {
      toast({
        title: "Delete failed",
        description: "Failed to delete the clip. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ clipId, updates }: { clipId: string; updates: Partial<Clip> }) => {
      return apiRequest("PATCH", `/api/clips/${clipId}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clips"] });
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "Failed to update the clip. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDeleteClip = useCallback((clipId: string) => {
    deleteMutation.mutate(clipId);
    setTimelineClipIds((prev) => prev.filter((id) => id !== clipId));
    if (selectedClipId === clipId) {
      setSelectedClipId(null);
    }
  }, [deleteMutation, selectedClipId]);

  const handleRenameClip = useCallback((clipId: string, newName: string) => {
    updateMutation.mutate({ clipId, updates: { name: newName } });
  }, [updateMutation]);

  const handleUpdateClip = useCallback((clipId: string, updates: Partial<Clip>) => {
    updateMutation.mutate({ clipId, updates });
  }, [updateMutation]);

  const handleAddToTimeline = useCallback((clipId: string) => {
    if (!timelineClipIds.includes(clipId)) {
      setTimelineClipIds((prev) => [...prev, clipId]);
      toast({
        title: "Clip added",
        description: "The clip has been added to your timeline.",
      });
    }
  }, [timelineClipIds, toast]);

  const handleRemoveFromTimeline = useCallback((clipId: string) => {
    setTimelineClipIds((prev) => prev.filter((id) => id !== clipId));
    if (selectedClipId === clipId) {
      setSelectedClipId(null);
    }
  }, [selectedClipId]);

  const handleReorderClips = useCallback((clipId: string, newOrder: number) => {
    setTimelineClipIds((prev) => {
      const filtered = prev.filter((id) => id !== clipId);
      filtered.splice(newOrder, 0, clipId);
      return filtered;
    });
  }, []);

  const handleMoveUp = useCallback((clipId: string) => {
    const currentIndex = timelineClipIds.indexOf(clipId);
    if (currentIndex > 0) {
      handleReorderClips(clipId, currentIndex - 1);
    }
  }, [timelineClipIds, handleReorderClips]);

  const handleMoveDown = useCallback((clipId: string) => {
    const currentIndex = timelineClipIds.indexOf(clipId);
    if (currentIndex < timelineClipIds.length - 1) {
      handleReorderClips(clipId, currentIndex + 1);
    }
  }, [timelineClipIds, handleReorderClips]);

  const handleSeek = useCallback((time: number) => {
    setCurrentTime(time);
  }, []);

  const handlePlayPause = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const handleExport = useCallback(async () => {
    if (timelineClipIds.length === 0) {
      toast({
        title: "Nothing to export",
        description: "Add some clips to the timeline first.",
        variant: "destructive",
      });
      return;
    }

    setShowExportModal(true);
    setExportJob({
      id: "temp",
      projectId: "temp",
      status: "pending",
      progress: 0,
    });

    try {
      let projectId = currentProjectId;

      if (!projectId) {
        const projectResult = await createProjectMutation.mutateAsync({
          name: `Export ${new Date().toLocaleString()}`,
        });
        projectId = projectResult.project.id;
      }

      if (projectId) {
        await apiRequest("PATCH", `/api/projects/${projectId}/timeline`, {
          clips: timelineClips.map(clip => ({
            id: clip.id,
            start: clip.start,
            end: clip.end,
            position: clip.timelineStart,
          })),
        });

        startExportMutation.mutate(projectId);
      }
    } catch (err) {
      console.error("Export error:", err);
      toast({
        title: "Export failed",
        description: "Failed to start export. Please try again.",
        variant: "destructive",
      });
      setShowExportModal(false);
      setExportJob(null);
    }
  }, [timelineClipIds, timelineClips, currentProjectId, createProjectMutation, startExportMutation, toast]);

  const handleDownloadExport = useCallback(() => {
    if (exportJob?.outputUrl) {
      const a = document.createElement("a");
      a.href = exportJob.outputUrl;
      a.download = `audition-export-${Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

    toast({
      title: "Download started",
      description: "Your video is being downloaded.",
    });
    setShowExportModal(false);
    setExportJob(null);
  }, [exportJob, toast]);

  const handleCancelExport = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    setShowExportModal(false);
    setExportJob(null);
  }, []);

  if (clipsLoading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header showStatus={false} />
        <main className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading clips...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header showStatus={false} />

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-64 border-r bg-muted/30 flex-shrink-0 overflow-hidden">
          <ClipLibrary
            clips={clips}
            selectedClipId={selectedClipId}
            onSelectClip={setSelectedClipId}
            onDeleteClip={handleDeleteClip}
            onRenameClip={handleRenameClip}
            onAddToTimeline={handleAddToTimeline}
          />
        </aside>

        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-hidden">
            <TimelineEditor
              clips={clips}
              timelineClips={timelineClips}
              selectedClipId={selectedClipId}
              currentTime={currentTime}
              isPlaying={isPlaying}
              onSelectClip={setSelectedClipId}
              onSeek={handleSeek}
              onPlayPause={handlePlayPause}
              onReorderClips={handleReorderClips}
            />
          </div>

          <div className="h-20 border-t bg-background flex items-center justify-between px-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Film className="h-4 w-4" />
              <span>
                {timelineClipIds.length} clip{timelineClipIds.length !== 1 ? "s" : ""} in timeline
              </span>
            </div>

            <Button
              size="lg"
              onClick={handleExport}
              disabled={timelineClipIds.length === 0}
              data-testid="button-render-video"
            >
              Render Video
            </Button>
          </div>
        </main>

        <aside className="w-80 border-l bg-muted/30 flex-shrink-0 overflow-hidden">
          <PropertiesPanel
            clip={selectedClip}
            totalClips={timelineClipIds.length}
            onUpdateClip={handleUpdateClip}
            onMoveUp={handleMoveUp}
            onMoveDown={handleMoveDown}
            onDeleteClip={handleRemoveFromTimeline}
          />
        </aside>
      </div>

      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        exportJob={exportJob}
        onDownload={handleDownloadExport}
        onCancel={handleCancelExport}
      />
    </div>
  );
}
