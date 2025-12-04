import { z } from "zod";

// Clip model - represents a recorded video clip
export const clipSchema = z.object({
  id: z.string(),
  name: z.string(),
  duration: z.number(), // in seconds
  start: z.number().default(0), // trim start in seconds
  end: z.number(), // trim end in seconds
  position: z.number().default(0), // position in timeline
  order: z.number().default(0), // ordering index
  fileUrl: z.string().optional(), // URL after upload to backend
  localBlobUrl: z.string().optional(), // local blob URL before upload
  thumbnailUrl: z.string().optional(),
  mimeType: z.string().default("video/webm"),
  size: z.number().optional(), // file size in bytes
});

export type Clip = z.infer<typeof clipSchema>;

export const insertClipSchema = clipSchema.omit({ id: true });
export type InsertClip = z.infer<typeof insertClipSchema>;

// Project model - represents a video editing project
export const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
  width: z.number().default(1920),
  height: z.number().default(1080),
  fps: z.number().default(30),
  duration: z.number().default(0), // total duration in seconds
  clips: z.array(z.string()).default([]), // array of clip IDs
  openshotProjectId: z.string().optional(), // OpenShot Cloud API project ID
});

export type Project = z.infer<typeof projectSchema>;

export const insertProjectSchema = projectSchema.omit({ id: true });
export type InsertProject = z.infer<typeof insertProjectSchema>;

// Export job model - represents a video export/render job
export const exportJobSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  status: z.enum(["pending", "processing", "completed", "failed"]),
  progress: z.number().default(0), // 0-100
  outputUrl: z.string().optional(),
  error: z.string().optional(),
  openshotExportId: z.string().optional(),
});

export type ExportJob = z.infer<typeof exportJobSchema>;

export const insertExportJobSchema = exportJobSchema.omit({ id: true });
export type InsertExportJob = z.infer<typeof insertExportJobSchema>;

// Recording state enum
export const recordingStateSchema = z.enum([
  "idle",
  "recording",
  "paused",
  "processing",
  "preview",
]);
export type RecordingState = z.infer<typeof recordingStateSchema>;

// API response types
export const uploadClipResponseSchema = z.object({
  success: z.boolean(),
  clip: clipSchema.optional(),
  error: z.string().optional(),
});

export type UploadClipResponse = z.infer<typeof uploadClipResponseSchema>;

export const exportResponseSchema = z.object({
  success: z.boolean(),
  job: exportJobSchema.optional(),
  error: z.string().optional(),
});

export type ExportResponse = z.infer<typeof exportResponseSchema>;

// Timeline position helper
export interface TimelineClip extends Clip {
  timelineStart: number; // calculated start position in timeline
  timelineEnd: number; // calculated end position in timeline
}

// User model (keeping for compatibility)
export const users = {
  id: "",
  username: "",
  password: "",
};

export const insertUserSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = {
  id: string;
  username: string;
  password: string;
};
