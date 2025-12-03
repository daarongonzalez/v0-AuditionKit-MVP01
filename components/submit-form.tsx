"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useRecordingStore } from "@/lib/recording-store"
import { CheckCircle2 } from "lucide-react"

export function SubmitForm() {
  const clips = useRecordingStore((state) => state.clips)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const totalDuration = clips.reduce((acc, clip) => acc + clip.duration, 0)

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    // Simulate submission
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsSubmitted(true)
    setIsSubmitting(false)
  }

  if (isSubmitted) {
    return (
      <div className="text-center">
        <CheckCircle2 className="w-16 h-16 text-accent mx-auto mb-4" />
        <h2 className="font-mono text-xl font-medium mb-2">Audition Submitted!</h2>
        <p className="font-mono text-sm text-muted-foreground">
          Thank you for your submission. We'll be in touch soon.
        </p>
      </div>
    )
  }

  if (clips.length === 0) {
    return (
      <div className="text-center">
        <p className="font-mono text-muted-foreground mb-4">You haven't recorded any clips yet.</p>
        <Button asChild className="font-mono bg-primary text-primary-foreground hover:bg-primary/90">
          <a href="/record/recorder">Start Recording</a>
        </Button>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-muted/20 rounded-lg p-6 mb-6">
        <h3 className="font-mono text-sm font-medium mb-4">Submission Summary</h3>
        <div className="space-y-2">
          <div className="flex justify-between font-mono text-sm">
            <span className="text-muted-foreground">Total Clips:</span>
            <span>{clips.length}</span>
          </div>
          <div className="flex justify-between font-mono text-sm">
            <span className="text-muted-foreground">Total Duration:</span>
            <span>{formatDuration(totalDuration)}</span>
          </div>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        {clips.map((clip, index) => (
          <div key={clip.id} className="flex items-center justify-between bg-muted/10 rounded-lg px-4 py-3">
            <span className="font-mono text-sm">
              {index + 1}. {clip.label}
            </span>
            <span className="font-mono text-xs text-muted-foreground">{formatDuration(clip.duration)}</span>
          </div>
        ))}
      </div>

      <Button
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="w-full font-mono bg-primary text-primary-foreground hover:bg-primary/90"
      >
        {isSubmitting ? "Submitting..." : "Submit Audition"}
      </Button>
    </div>
  )
}
