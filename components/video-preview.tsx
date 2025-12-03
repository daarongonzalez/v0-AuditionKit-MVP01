"use client"

import type { Clip } from "@/lib/recording-store"

interface VideoPreviewProps {
  clip?: Clip
}

export function VideoPreview({ clip }: VideoPreviewProps) {
  if (!clip) {
    return (
      <div className="flex-1 rounded-lg bg-black/80 flex items-center justify-center">
        <p className="font-mono text-sm text-muted-foreground">Select a clip to preview</p>
      </div>
    )
  }

  return (
    <div className="flex-1 rounded-lg bg-black/80 overflow-hidden">
      <video key={clip.id} src={clip.url} className="w-full h-full object-contain" controls playsInline />
    </div>
  )
}
