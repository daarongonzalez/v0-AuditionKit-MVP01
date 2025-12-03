"use client"

import { useState, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { useRecordingStore } from "@/lib/recording-store"

type RecordingState = "idle" | "recording" | "paused" | "stopped"

export function ScreenRecorder() {
  const [recordingState, setRecordingState] = useState<RecordingState>("idle")
  const [error, setError] = useState<string | null>(null)
  const [duration, setDuration] = useState(0)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const videoRef = useRef<HTMLVideoElement>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const addClip = useRecordingStore((state) => state.addClip)

  const startTimer = useCallback(() => {
    timerRef.current = setInterval(() => {
      setDuration((prev) => prev + 1)
    }, 1000)
  }, [])

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const startRecording = async () => {
    try {
      setError(null)
      chunksRef.current = []
      setDuration(0)

      // Request screen capture with audio
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 30 },
        },
        audio: true,
      })

      streamRef.current = stream

      // Show preview
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.muted = true
        videoRef.current.play()
      }

      // Determine supported MIME type
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : MediaRecorder.isTypeSupported("video/webm")
          ? "video/webm"
          : "video/mp4"

      const mediaRecorder = new MediaRecorder(stream, { mimeType })
      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType })
        const clipId = `clip-${Date.now()}`
        const clipUrl = URL.createObjectURL(blob)

        addClip({
          id: clipId,
          blob,
          url: clipUrl,
          duration: duration,
          label: `Recording ${new Date().toLocaleTimeString()}`,
        })

        // Show the recorded video
        if (videoRef.current) {
          videoRef.current.srcObject = null
          videoRef.current.src = clipUrl
          videoRef.current.muted = false
        }
      }

      // Handle stream ending (user stops sharing)
      stream.getVideoTracks()[0].onended = () => {
        stopRecording()
      }

      mediaRecorder.start(1000) // Collect data every second
      setRecordingState("recording")
      startTimer()
    } catch (err) {
      console.error("Error starting recording:", err)
      setError("Failed to start recording. Please allow screen sharing permissions.")
    }
  }

  const stopRecording = useCallback(() => {
    stopTimer()

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop()
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }

    setRecordingState("stopped")
  }, [stopTimer])

  const pauseRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.pause()
      stopTimer()
      setRecordingState("paused")
    }
  }

  const resumeRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "paused") {
      mediaRecorderRef.current.resume()
      startTimer()
      setRecordingState("recording")
    }
  }

  const resetRecorder = () => {
    if (videoRef.current) {
      videoRef.current.src = ""
      videoRef.current.srcObject = null
    }
    setRecordingState("idle")
    setDuration(0)
    chunksRef.current = []
  }

  return (
    <div className="flex-1 flex flex-col items-center">
      {/* Video preview area */}
      <div className="w-full max-w-4xl aspect-video rounded-lg bg-black/80 overflow-hidden mb-6 relative">
        <video
          ref={videoRef}
          className="w-full h-full object-contain"
          playsInline
          controls={recordingState === "stopped"}
        />

        {recordingState === "idle" && (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="font-mono text-muted-foreground text-sm">Click Record to start capturing your screen</p>
          </div>
        )}

        {(recordingState === "recording" || recordingState === "paused") && (
          <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/60 rounded-full px-3 py-1.5">
            <div
              className={`w-2 h-2 rounded-full ${recordingState === "recording" ? "bg-red-500 animate-pulse" : "bg-yellow-500"}`}
            />
            <span className="font-mono text-sm text-white">{formatDuration(duration)}</span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 mb-4">
        {recordingState === "idle" && (
          <Button
            onClick={startRecording}
            className="font-mono px-8 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Record
          </Button>
        )}

        {recordingState === "recording" && (
          <>
            <Button onClick={pauseRecording} variant="secondary" className="font-mono px-6">
              Pause
            </Button>
            <Button
              onClick={stopRecording}
              className="font-mono px-8 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Stop Recording
            </Button>
          </>
        )}

        {recordingState === "paused" && (
          <>
            <Button onClick={resumeRecording} variant="secondary" className="font-mono px-6">
              Resume
            </Button>
            <Button
              onClick={stopRecording}
              className="font-mono px-8 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Stop Recording
            </Button>
          </>
        )}

        {recordingState === "stopped" && (
          <Button
            onClick={resetRecorder}
            className="font-mono px-8 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Record Again
          </Button>
        )}
      </div>

      {/* Error message */}
      {error && <p className="font-mono text-sm text-destructive mt-2">{error}</p>}

      {/* Permissions note */}
      <p className="font-mono text-sm text-muted-foreground text-center mt-4">
        Note: In order to use our audition environment,
        <br />
        you'll need to allow the needed permissions.
      </p>
    </div>
  )
}
