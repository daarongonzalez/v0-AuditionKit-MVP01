import { useState, useRef, useCallback, useEffect } from "react";
import type { RecordingState } from "@shared/schema";

interface UseScreenRecorderOptions {
  mimeType?: string;
  videoBitsPerSecond?: number;
}

interface UseScreenRecorderReturn {
  state: RecordingState;
  recordedBlob: Blob | null;
  recordedUrl: string | null;
  duration: number;
  error: string | null;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  pauseRecording: () => void;
  resumeRecording: () => void;
  resetRecording: () => void;
  isSupported: boolean;
}

export function useScreenRecorder(
  options: UseScreenRecorderOptions = {}
): UseScreenRecorderReturn {
  const {
    mimeType = "video/webm;codecs=vp9",
    videoBitsPerSecond = 2500000,
  } = options;

  const [state, setState] = useState<RecordingState>("idle");
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef<number>(0);
  const pausedDurationRef = useRef<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const isSupported =
    typeof navigator !== "undefined" &&
    "mediaDevices" in navigator &&
    "getDisplayMedia" in navigator.mediaDevices;

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    clearTimer();
    timerRef.current = setInterval(() => {
      const now = Date.now();
      const elapsed = (now - startTimeRef.current - pausedDurationRef.current) / 1000;
      setDuration(Math.floor(elapsed));
    }, 100);
  }, [clearTimer]);

  const getSupportedMimeType = useCallback((): string => {
    const types = [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm",
      "video/mp4",
    ];

    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    }
    return "video/webm";
  }, []);

  const startRecording = useCallback(async () => {
    if (!isSupported) {
      setError("Screen recording is not supported in this browser");
      return;
    }

    try {
      setError(null);
      setState("processing");

      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 30 },
        },
        audio: true,
      });

      let combinedStream = displayStream;

      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
          },
        });

        const audioTracks = audioStream.getAudioTracks();
        const displayAudioTracks = displayStream.getAudioTracks();

        const allTracks = [
          ...displayStream.getVideoTracks(),
          ...displayAudioTracks,
          ...audioTracks,
        ];

        combinedStream = new MediaStream(allTracks);
      } catch {
        console.log("Microphone access denied, recording without mic audio");
      }

      streamRef.current = combinedStream;

      const actualMimeType = MediaRecorder.isTypeSupported(mimeType)
        ? mimeType
        : getSupportedMimeType();

      const mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType: actualMimeType,
        videoBitsPerSecond,
      });

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: actualMimeType });
        setRecordedBlob(blob);
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);
        setState("preview");
        clearTimer();
      };

      mediaRecorder.onerror = (event) => {
        console.error("MediaRecorder error:", event);
        setError("Recording failed. Please try again.");
        setState("idle");
        clearTimer();
      };

      displayStream.getVideoTracks()[0].onended = () => {
        if (mediaRecorderRef.current?.state === "recording") {
          stopRecording();
        }
      };

      mediaRecorder.start(1000);
      startTimeRef.current = Date.now();
      pausedDurationRef.current = 0;
      setDuration(0);
      startTimer();
      setState("recording");
    } catch (err) {
      console.error("Failed to start recording:", err);
      if (err instanceof Error && err.name === "NotAllowedError") {
        setError("Screen sharing was denied. Please allow access to record.");
      } else {
        setError("Failed to start recording. Please try again.");
      }
      setState("idle");
    }
  }, [isSupported, mimeType, videoBitsPerSecond, getSupportedMimeType, startTimer, clearTimer]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setState("processing");
  }, []);

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.pause();
      clearTimer();
      pausedDurationRef.current = Date.now() - startTimeRef.current - duration * 1000;
      setState("paused");
    }
  }, [duration, clearTimer]);

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "paused") {
      mediaRecorderRef.current.resume();
      startTimeRef.current = Date.now() - duration * 1000;
      pausedDurationRef.current = 0;
      startTimer();
      setState("recording");
    }
  }, [duration, startTimer]);

  const resetRecording = useCallback(() => {
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
    }
    setRecordedBlob(null);
    setRecordedUrl(null);
    setDuration(0);
    setError(null);
    chunksRef.current = [];
    setState("idle");
  }, [recordedUrl]);

  useEffect(() => {
    return () => {
      clearTimer();
      if (recordedUrl) {
        URL.revokeObjectURL(recordedUrl);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [clearTimer, recordedUrl]);

  return {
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
  };
}
