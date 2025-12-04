import { useState } from "react";
import { useScreenRecorder } from "@/hooks/use-screen-recorder";
import { Header } from "@/components/recording/header";
import { VideoPreview } from "@/components/recording/video-preview";
import { RecordingControls } from "@/components/recording/recording-controls";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

export default function RecordingStudio() {
  const {
    state,
    recordedBlob,
    recordedUrl,
    duration,
    error,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    resetRecording,
    isSupported,
  } = useScreenRecorder();

  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [isUploading, setIsUploading] = useState(false);

  const uploadMutation = useMutation({
    mutationFn: async (blob: Blob) => {
      const formData = new FormData();
      const fileName = `recording-${Date.now()}.webm`;
      formData.append("file", blob, fileName);
      formData.append("name", `Recording ${new Date().toLocaleString()}`);
      formData.append("duration", String(duration));

      const response = await fetch("/api/clips/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clips"] });
      toast({
        title: "Clip uploaded",
        description: "Your recording has been added to the clips library.",
      });
      resetRecording();
      setLocation("/editor");
    },
    onError: () => {
      toast({
        title: "Upload failed",
        description: "Failed to upload your recording. Please try again.",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsUploading(false);
    },
  });

  const handleDownload = () => {
    if (!recordedUrl || !recordedBlob) return;

    const a = document.createElement("a");
    a.href = recordedUrl;
    a.download = `audition-recording-${Date.now()}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    toast({
      title: "Download started",
      description: "Your recording is being downloaded.",
    });
  };

  const handleUpload = () => {
    if (!recordedBlob) return;
    setIsUploading(true);
    uploadMutation.mutate(recordedBlob);
  };

  if (!isSupported) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header state="idle" showStatus={false} />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="text-center max-w-md">
            <h1 className="text-2xl font-semibold mb-4" data-testid="text-unsupported">
              Screen Recording Not Supported
            </h1>
            <p className="text-muted-foreground">
              Your browser doesn&apos;t support screen recording. Please try using a modern browser
              like Chrome, Firefox, or Edge.
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header state={state} showStatus={true} />

      <main className="flex-1 flex flex-col">
        <div className="flex-1 flex items-center justify-center p-6">
          <VideoPreview videoUrl={recordedUrl} state={state} />
        </div>

        {error && (
          <div className="px-6 pb-4">
            <div className="max-w-4xl mx-auto p-4 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive" data-testid="text-error">
                {error}
              </p>
            </div>
          </div>
        )}

        <RecordingControls
          state={state}
          duration={duration}
          recordedBlob={recordedBlob}
          onStart={startRecording}
          onStop={stopRecording}
          onPause={pauseRecording}
          onResume={resumeRecording}
          onReset={resetRecording}
          onDownload={handleDownload}
          onUpload={handleUpload}
          isUploading={isUploading}
        />
      </main>
    </div>
  );
}
