# AuditionKit MVP

## Overview
AuditionKit is a browser-based screen recording and video editing tool designed for teaching auditions. It allows users to record their screen with audio, manage clips, arrange them on a timeline, and export the final video.

## Project Architecture

### Frontend (React + Vite)
- **Onboarding** (`/`): 5-step wizard walking users through audition process
- **Recording Studio** (`/record`): Main screen recording interface with MediaRecorder API integration
- **Video Editor** (`/editor`): Timeline-based clip arrangement with properties panel

### Backend (Express)
- File upload handling with Multer
- In-memory storage for clips, projects, and export jobs
- REST API endpoints for CRUD operations

### Key Technologies
- React with TypeScript
- Tailwind CSS + shadcn/ui components
- Express.js backend
- MediaRecorder API for screen capture
- Wouter for routing
- TanStack Query for data fetching

## File Structure

```
client/src/
├── components/
│   ├── onboarding/        # Onboarding wizard components
│   │   ├── step-indicator.tsx
│   │   └── wizard-layout.tsx
│   ├── recording/         # Screen recording components
│   │   ├── header.tsx
│   │   ├── status-badge.tsx
│   │   ├── video-preview.tsx
│   │   └── recording-controls.tsx
│   ├── editor/            # Video editor components
│   │   ├── clip-library.tsx
│   │   ├── timeline-editor.tsx
│   │   ├── properties-panel.tsx
│   │   └── export-modal.tsx
│   ├── theme-provider.tsx
│   ├── theme-toggle.tsx
│   └── ui/                # shadcn/ui components
├── hooks/
│   ├── use-screen-recorder.ts
│   └── use-toast.ts
├── lib/
│   ├── format-time.ts
│   ├── queryClient.ts
│   └── utils.ts
├── pages/
│   ├── onboarding.tsx
│   ├── recording-studio.tsx
│   ├── video-editor.tsx
│   └── not-found.tsx
└── App.tsx

server/
├── index.ts
├── routes.ts              # API endpoints
├── storage.ts             # In-memory data storage
├── static.ts
└── vite.ts

shared/
└── schema.ts              # Shared TypeScript types and Zod schemas
```

## API Endpoints

### Clips
- `GET /api/clips` - List all clips
- `GET /api/clips/:id` - Get single clip
- `POST /api/clips/upload` - Upload a video clip
- `PATCH /api/clips/:id` - Update clip properties
- `DELETE /api/clips/:id` - Delete a clip

### Projects
- `GET /api/projects` - List all projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project details
- `PATCH /api/projects/:id` - Update project
- `PATCH /api/projects/:id/timeline` - Update timeline clips
- `DELETE /api/projects/:id` - Delete project

### Exports
- `POST /api/exports` - Start export job
- `GET /api/exports/:id` - Get export job status
- `GET /api/exports/:id/download` - Download exported video

### Static Files
- `/uploads/*` - Serve uploaded video files

## Design System

### Typography
- Primary font: Inter
- Monospace font: JetBrains Mono (for timecodes)

### Theme
- Light/dark mode support via ThemeProvider
- shadcn/ui component library
- Tailwind CSS for styling

## Onboarding Flow
1. Step 1: Make a copy of the audition outline (link provided)
2. Step 2: Download/navigate to official slide deck (link provided)
3. Step 3: Write script in audition outline
4. Step 4: Get demo environment ready for recording
5. Step 5: Start recording - redirects to Recording Studio

## Recording Flow
1. User clicks "Start Recording"
2. Browser prompts for screen/audio permissions
3. MediaRecorder captures screen + audio to WebM
4. User can pause/resume during recording
5. After stopping, preview is available
6. User can download locally or upload to timeline

## Editor Flow
1. Clips appear in left sidebar after upload
2. Add clips to timeline via menu or drag
3. Select clips to adjust trim points in properties panel
4. Reorder clips with up/down controls
5. Click "Render Video" to export final MP4

## Development Notes
- Screen recording requires HTTPS or localhost
- Uploads stored in `/uploads` directory
- Export is simulated (OpenShot Cloud API integration planned)
- Dark mode persisted in localStorage
