"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useRecordingStore, type Clip } from "@/lib/recording-store"
import { ClipCard } from "@/components/clip-card"
import { VideoPreview } from "@/components/video-preview"

export function TimelineEditor() {
  const { clips, reorderClips, removeClip, updateClip } = useRecordingStore()
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null)
  const [isExporting, setIsExporting] = useState(false)

  const selectedClip = clips.find((c) => c.id === selectedClipId)

  const moveClipUp = (index: number) => {
    if (index > 0) {
      reorderClips(index, index - 1)
    }
  }

  const moveClipDown = (index: number) => {
    if (index < clips.length - 1) {
      reorderClips(index, index + 1)
    }
  }

  const downloadClip = (clip: Clip) => {
    const a = document.createElement("a")
    a.href = clip.url
    a.download = `${clip.label}.webm`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  const exportAllClips = async () => {
    setIsExporting(true)

    // For MVP, we'll download all clips individually
    // In production, this would call the OpenShot API to merge clips
    for (const clip of clips) {
      downloadClip(clip)
      await new Promise((resolve) => setTimeout(resolve, 500))
    }

    setIsExporting(false)
  }

  if (clips.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center">
        <p className="font-mono text-muted-foreground text-center mb-4">No recordings yet. Record some clips first!</p>
        <Button asChild className="font-mono bg-primary text-primary-foreground hover:bg-primary/90">
          <a href="/record/recorder">Go to Recorder</a>
        </Button>
      </div>
    )
  }

  return (
    <div className="flex-1 flex gap-6">
      {/* Clips list */}
      <div className="w-80 flex flex-col">
        <h3 className="font-mono text-sm font-medium mb-4">Your Clips</h3>
        <div className="flex-1 space-y-3 overflow-y-auto">
          {clips.map((clip, index) => (
            <ClipCard
              key={clip.id}
              clip={clip}
              isSelected={clip.id === selectedClipId}
              onSelect={() => setSelectedClipId(clip.id)}
              onMoveUp={() => moveClipUp(index)}
              onMoveDown={() => moveClipDown(index)}
              onDelete={() => removeClip(clip.id)}
              onDownload={() => downloadClip(clip)}
              canMoveUp={index > 0}
              canMoveDown={index < clips.length - 1}
            />
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-border">
          <Button
            onClick={exportAllClips}
            disabled={isExporting}
            className="w-full font-mono bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isExporting ? "Exporting..." : "Export All Clips"}
          </Button>
        </div>
      </div>

      {/* Preview area */}
      <div className="flex-1 flex flex-col">
        <h3 className="font-mono text-sm font-medium mb-4">Preview</h3>
        <VideoPreview clip={selectedClip} />
      </div>
    </div>
  )
}
