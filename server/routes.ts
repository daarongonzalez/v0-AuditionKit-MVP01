import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { insertClipSchema } from "@shared/schema";

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const uploadStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname) || ".webm";
    cb(null, `clip-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage: uploadStorage,
  limits: {
    fileSize: 500 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const allowedMimes = ["video/webm", "video/mp4", "video/quicktime"];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only WebM, MP4, and MOV are allowed."));
    }
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/clips", async (_req: Request, res: Response) => {
    try {
      const clips = await storage.getClips();
      res.json({ clips });
    } catch (error) {
      console.error("Error fetching clips:", error);
      res.status(500).json({ error: "Failed to fetch clips" });
    }
  });

  app.get("/api/clips/:id", async (req: Request, res: Response) => {
    try {
      const clip = await storage.getClip(req.params.id);
      if (!clip) {
        return res.status(404).json({ error: "Clip not found" });
      }
      res.json({ clip });
    } catch (error) {
      console.error("Error fetching clip:", error);
      res.status(500).json({ error: "Failed to fetch clip" });
    }
  });

  app.post("/api/clips/upload", upload.single("file"), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const { name, duration } = req.body;
      const parsedDuration = parseFloat(duration) || 0;

      const clipData = {
        name: name || `Recording ${new Date().toLocaleString()}`,
        duration: parsedDuration,
        start: 0,
        end: parsedDuration,
        position: 0,
        order: 0,
        fileUrl: `/uploads/${req.file.filename}`,
        mimeType: req.file.mimetype,
        size: req.file.size,
      };

      const clip = await storage.createClip(clipData);
      res.json({ success: true, clip });
    } catch (error) {
      console.error("Error uploading clip:", error);
      res.status(500).json({ error: "Failed to upload clip" });
    }
  });

  app.patch("/api/clips/:id", async (req: Request, res: Response) => {
    try {
      const clip = await storage.updateClip(req.params.id, req.body);
      if (!clip) {
        return res.status(404).json({ error: "Clip not found" });
      }
      res.json({ clip });
    } catch (error) {
      console.error("Error updating clip:", error);
      res.status(500).json({ error: "Failed to update clip" });
    }
  });

  app.delete("/api/clips/:id", async (req: Request, res: Response) => {
    try {
      const clip = await storage.getClip(req.params.id);
      if (!clip) {
        return res.status(404).json({ error: "Clip not found" });
      }

      if (clip.fileUrl) {
        const filePath = path.join(process.cwd(), clip.fileUrl);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }

      await storage.deleteClip(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting clip:", error);
      res.status(500).json({ error: "Failed to delete clip" });
    }
  });

  app.get("/api/projects", async (_req: Request, res: Response) => {
    try {
      const projects = await storage.getProjects();
      res.json({ projects });
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.post("/api/projects", async (req: Request, res: Response) => {
    try {
      const project = await storage.createProject(req.body);
      res.json({ project });
    } catch (error) {
      console.error("Error creating project:", error);
      res.status(500).json({ error: "Failed to create project" });
    }
  });

  app.get("/api/projects/:id", async (req: Request, res: Response) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json({ project });
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ error: "Failed to fetch project" });
    }
  });

  app.patch("/api/projects/:id", async (req: Request, res: Response) => {
    try {
      const project = await storage.updateProject(req.params.id, req.body);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json({ project });
    } catch (error) {
      console.error("Error updating project:", error);
      res.status(500).json({ error: "Failed to update project" });
    }
  });

  app.patch("/api/projects/:id/timeline", async (req: Request, res: Response) => {
    try {
      const { clips } = req.body;
      if (!Array.isArray(clips)) {
        return res.status(400).json({ error: "Invalid clips array" });
      }

      let totalDuration = 0;
      for (const clipData of clips) {
        totalDuration += (clipData.end - clipData.start);
      }

      const project = await storage.updateProject(req.params.id, {
        clips: clips.map((c: { id: string }) => c.id),
        duration: totalDuration,
      });

      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json({ project });
    } catch (error) {
      console.error("Error updating timeline:", error);
      res.status(500).json({ error: "Failed to update timeline" });
    }
  });

  app.delete("/api/projects/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteProject(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting project:", error);
      res.status(500).json({ error: "Failed to delete project" });
    }
  });

  app.post("/api/exports", async (req: Request, res: Response) => {
    try {
      const { projectId } = req.body;
      if (!projectId) {
        return res.status(400).json({ error: "Project ID is required" });
      }

      const project = await storage.getProject(projectId);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      const exportJob = await storage.createExportJob({
        projectId,
        status: "pending",
        progress: 0,
      });

      setTimeout(async () => {
        await storage.updateExportJob(exportJob.id, { status: "processing", progress: 25 });
      }, 1000);

      setTimeout(async () => {
        await storage.updateExportJob(exportJob.id, { progress: 50 });
      }, 2000);

      setTimeout(async () => {
        await storage.updateExportJob(exportJob.id, { progress: 75 });
      }, 3000);

      setTimeout(async () => {
        await storage.updateExportJob(exportJob.id, { 
          status: "completed", 
          progress: 100,
          outputUrl: `/api/exports/${exportJob.id}/download`
        });
      }, 4000);

      res.json({ job: exportJob });
    } catch (error) {
      console.error("Error creating export job:", error);
      res.status(500).json({ error: "Failed to create export job" });
    }
  });

  app.get("/api/exports/:id", async (req: Request, res: Response) => {
    try {
      const job = await storage.getExportJob(req.params.id);
      if (!job) {
        return res.status(404).json({ error: "Export job not found" });
      }
      res.json({ job });
    } catch (error) {
      console.error("Error fetching export job:", error);
      res.status(500).json({ error: "Failed to fetch export job" });
    }
  });

  app.get("/api/exports/:id/download", async (req: Request, res: Response) => {
    try {
      const job = await storage.getExportJob(req.params.id);
      if (!job) {
        return res.status(404).json({ error: "Export job not found" });
      }
      if (job.status !== "completed") {
        return res.status(400).json({ error: "Export not yet completed" });
      }

      res.setHeader("Content-Type", "video/mp4");
      res.setHeader("Content-Disposition", `attachment; filename="audition-export-${job.id}.mp4"`);
      res.send(Buffer.from("Placeholder MP4 content"));
    } catch (error) {
      console.error("Error downloading export:", error);
      res.status(500).json({ error: "Failed to download export" });
    }
  });

  return httpServer;
}
