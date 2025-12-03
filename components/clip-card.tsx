"use client"

import type { Clip } from "@/lib/recording-store"
import { Button } from "@/components/ui/button"
import { ArrowUp, ArrowDown, Trash2, Download } from "lucide-react"
import { cn } from "@/lib/utils"

interface ClipCardProps {
  clip: Clip
  isSelected: boolean
  onSelect: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  onDelete: () => void
  onDownload: () => void
  canMoveUp: boolean
  canMoveDown: boolean
}

export function ClipCard({
  clip,
  isSelected,
  onSelect,
  onMoveUp,
  onMoveDown,
  onDelete,
  onDownload,
  canMoveUp,
  canMoveDown,
}: ClipCardProps) {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div
      className={cn(
        "p-3 rounded-lg border cursor-pointer transition-colors",
        isSelected ? "border-primary bg-primary/10" : "border-border bg-muted/20 hover:bg-muted/40",
      )}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-mono text-sm font-medium truncate">{clip.label}</p>
          <p className="font-mono text-xs text-muted-foreground">{formatDuration(clip.duration)}</p>
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            onClick={(e) => {
              e.stopPropagation()
              onMoveUp()
            }}
            disabled={!canMoveUp}
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            onClick={(e) => {
              e.stopPropagation()
              onMoveDown()
            }}
            disabled={!canMoveDown}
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
            e.stopPropagation()
            onDownload()
          }}
        >
          <Download className="h-3 w-3 mr-1" />
          Download
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 text-xs font-mono text-destructive hover:text-destructive"
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
        >
          <Trash2 className="h-3 w-3 mr-1" />
          Delete
        </Button>
      </div>
    </div>
  )
}
