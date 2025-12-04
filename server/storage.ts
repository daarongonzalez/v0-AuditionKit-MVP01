import { randomUUID } from "crypto";
import type { Clip, InsertClip, Project, InsertProject, ExportJob, InsertExportJob } from "@shared/schema";

export interface IStorage {
  getClips(): Promise<Clip[]>;
  getClip(id: string): Promise<Clip | undefined>;
  createClip(clip: InsertClip): Promise<Clip>;
  updateClip(id: string, updates: Partial<Clip>): Promise<Clip | undefined>;
  deleteClip(id: string): Promise<boolean>;

  getProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;

  getExportJobs(): Promise<ExportJob[]>;
  getExportJob(id: string): Promise<ExportJob | undefined>;
  createExportJob(job: InsertExportJob): Promise<ExportJob>;
  updateExportJob(id: string, updates: Partial<ExportJob>): Promise<ExportJob | undefined>;
}

export class MemStorage implements IStorage {
  private clips: Map<string, Clip>;
  private projects: Map<string, Project>;
  private exportJobs: Map<string, ExportJob>;

  constructor() {
    this.clips = new Map();
    this.projects = new Map();
    this.exportJobs = new Map();
  }

  async getClips(): Promise<Clip[]> {
    return Array.from(this.clips.values()).sort((a, b) => a.order - b.order);
  }

  async getClip(id: string): Promise<Clip | undefined> {
    return this.clips.get(id);
  }

  async createClip(insertClip: InsertClip): Promise<Clip> {
    const id = randomUUID();
    const clip: Clip = {
      ...insertClip,
      id,
      start: insertClip.start ?? 0,
      end: insertClip.end ?? insertClip.duration,
      position: insertClip.position ?? 0,
      order: this.clips.size,
      mimeType: insertClip.mimeType ?? "video/webm",
    };
    this.clips.set(id, clip);
    return clip;
  }

  async updateClip(id: string, updates: Partial<Clip>): Promise<Clip | undefined> {
    const clip = this.clips.get(id);
    if (!clip) return undefined;
    
    const updatedClip = { ...clip, ...updates };
    this.clips.set(id, updatedClip);
    return updatedClip;
  }

  async deleteClip(id: string): Promise<boolean> {
    return this.clips.delete(id);
  }

  async getProjects(): Promise<Project[]> {
    return Array.from(this.projects.values());
  }

  async getProject(id: string): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = randomUUID();
    const project: Project = {
      ...insertProject,
      id,
      width: insertProject.width ?? 1920,
      height: insertProject.height ?? 1080,
      fps: insertProject.fps ?? 30,
      duration: insertProject.duration ?? 0,
      clips: insertProject.clips ?? [],
    };
    this.projects.set(id, project);
    return project;
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined> {
    const project = this.projects.get(id);
    if (!project) return undefined;
    
    const updatedProject = { ...project, ...updates };
    this.projects.set(id, updatedProject);
    return updatedProject;
  }

  async deleteProject(id: string): Promise<boolean> {
    return this.projects.delete(id);
  }

  async getExportJobs(): Promise<ExportJob[]> {
    return Array.from(this.exportJobs.values());
  }

  async getExportJob(id: string): Promise<ExportJob | undefined> {
    return this.exportJobs.get(id);
  }

  async createExportJob(insertJob: InsertExportJob): Promise<ExportJob> {
    const id = randomUUID();
    const job: ExportJob = {
      ...insertJob,
      id,
      progress: insertJob.progress ?? 0,
    };
    this.exportJobs.set(id, job);
    return job;
  }

  async updateExportJob(id: string, updates: Partial<ExportJob>): Promise<ExportJob | undefined> {
    const job = this.exportJobs.get(id);
    if (!job) return undefined;
    
    const updatedJob = { ...job, ...updates };
    this.exportJobs.set(id, updatedJob);
    return updatedJob;
  }
}

export const storage = new MemStorage();
