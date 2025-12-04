# AuditionKit MVP Design Guidelines

## Design Approach: Clean Productivity Interface

**Selected Approach**: Design System (inspired by Linear + Loom)
**Rationale**: This is a utility-focused recording and editing tool where clarity, efficiency, and intuitive workflows are paramount. Users need to focus on their audition performance, not navigate complex interfaces.

**Core Principles**:
- Distraction-free recording experience
- Clear visual hierarchy for recording states
- Intuitive timeline manipulation
- Immediate feedback for all actions

---

## Typography System

**Font Stack**: 
- Primary: Inter (via Google Fonts CDN)
- Monospace: JetBrains Mono (for timecodes/technical info)

**Hierarchy**:
- Page titles: `text-2xl font-semibold` (Recording Studio, Video Editor)
- Section headers: `text-lg font-medium` (Timeline, Clips Library)
- UI labels: `text-sm font-medium` (Recording controls, clip names)
- Body text: `text-sm` (Instructions, status messages)
- Technical info: `text-xs font-mono` (Timecodes, durations, file sizes)
- Button text: `text-sm font-medium`

---

## Layout System

**Spacing Primitives**: Use Tailwind units of `2`, `4`, `6`, `8`, `12`, `16`
- Component padding: `p-4` to `p-6`
- Section spacing: `space-y-6` to `space-y-8`
- Card/panel padding: `p-6`
- Button padding: `px-4 py-2` (standard), `px-6 py-3` (primary CTAs)
- Icon-text gaps: `gap-2`
- Timeline tracks: `gap-4` between layers

**Container Strategy**:
- Main workspace: `max-w-7xl mx-auto px-6`
- Recording preview: `max-w-4xl mx-auto`
- Timeline editor: Full-width with `px-6` gutters

---

## Application Layout Structure

### Recording View (Primary Interface)
**Layout**: Single-column, centered focus

1. **Header Bar** (`sticky top-0, h-16, border-b`)
   - Left: Logo + "AuditionKit" wordmark
   - Center: Current mode indicator ("Ready to Record" / "Recording" / "Processing")
   - Right: Settings icon

2. **Recording Preview Area** (`min-h-[60vh]`)
   - Centered video preview (`aspect-video, max-w-4xl`)
   - Empty state: Dashed border placeholder with "Click 'Start Recording' to begin"
   - Active recording: Live preview with subtle pulsing border
   - Playback: Standard video player controls overlay

3. **Control Panel** (`fixed bottom-0, w-full, border-t, bg-white, p-6`)
   - Center-aligned recording controls
   - Primary action button: Large circular record button (80px diameter)
   - Secondary controls: Pause, Stop (appear after recording starts)
   - Recording timer: `text-2xl font-mono` beneath controls
   - Download/Upload buttons: Appear after recording stops

### Timeline Editor View
**Layout**: Horizontal split with tool panels

1. **Top Bar** (Same as Recording View header)

2. **Main Workspace** (Three-panel horizontal layout)
   - **Left Sidebar** (`w-64, border-r`): Clips Library
     - List of uploaded clips with thumbnails
     - Each clip shows: thumbnail, name, duration
     - Drag handle for adding to timeline
   
   - **Center Timeline** (`flex-1`): 
     - Ruler with time markers (`text-xs font-mono`)
     - Track rows (clips appear as horizontal blocks)
     - Playhead indicator (vertical line, `border-l-2`)
     - Zoom controls (bottom-right corner)
   
   - **Right Sidebar** (`w-80, border-l`): Properties Panel
     - Selected clip details
     - Trim controls: Start/End time inputs (`font-mono`)
     - Reorder controls: Up/Down buttons

3. **Bottom Control Bar** (`fixed bottom-0, h-20, border-t`)
   - Left: Timeline playback controls
   - Center: Current time indicator
   - Right: "Render Video" primary button

---

## Component Library

### Recording Controls
- **Record Button**: Large circular button with inner dot icon
  - Idle state: Subtle border
  - Recording state: Animated pulse ring effect (use CSS animation sparingly)
- **Pause/Stop Buttons**: Icon buttons, `w-12 h-12 rounded-full`
- **Timer Display**: `text-3xl font-mono`, updates every second

### Video Preview Player
- **Container**: `aspect-video rounded-lg overflow-hidden`
- **Controls Overlay**: Semi-transparent bar at bottom
- **Playback Bar**: Thin progress indicator with scrubber handle
- **Icons**: Play/Pause, Volume, Fullscreen (Heroicons)

### Timeline Components
- **Clip Block**: Rounded rectangle with gradient background
  - Height: `h-16`
  - Shows: Clip name, duration overlay
  - Handles: Resize handles on edges (only when selected)
  
- **Playhead**: Vertical line (`w-0.5, border-l-2`) with draggable handle at top

- **Time Ruler**: Horizontal ruler with tick marks
  - Major ticks every second: `h-4`
  - Minor ticks every 500ms: `h-2`
  - Time labels: `text-xs font-mono` above ruler

### Clips Library (Sidebar)
- **Clip Card**: `rounded-lg border p-3 space-y-2`
  - Thumbnail: `aspect-video rounded overflow-hidden mb-2`
  - Clip name: `text-sm font-medium truncate`
  - Duration badge: `text-xs font-mono`
  - Three-dot menu: Additional actions (delete, rename)

### Properties Panel
- **Section Headers**: `text-sm font-medium mb-3`
- **Input Groups**: Label + input pairs with `space-y-1`
- **Time Inputs**: `font-mono text-sm` with format HH:MM:SS
- **Action Buttons**: Full-width buttons with icons, `space-y-2`

### Status Indicators
- **Recording Status Badge**: Pill-shaped, positioned top-left of preview
  - "Recording" with pulsing red dot
  - "Processing" with spinner
  - "Ready" in neutral state

### Export/Progress Modal
- **Overlay**: Full-screen semi-transparent backdrop
- **Modal Card**: `max-w-md rounded-lg p-8` centered
- **Progress Bar**: Linear progress indicator with percentage
- **Status Message**: `text-sm` with current step description
- **Action Buttons**: Cancel / Download (when complete)

---

## Buttons & Interactive Elements

**Primary Buttons**: `px-6 py-3 rounded-lg font-medium`
- "Start Recording", "Render Video", "Download MP4"

**Secondary Buttons**: `px-4 py-2 rounded-md font-medium border`
- "Upload Clip", "Cancel", "Save Project"

**Icon Buttons**: `w-10 h-10 rounded-md` for toolbar actions
- Use Heroicons consistently throughout

**Disabled States**: Reduce opacity to 50%, cursor-not-allowed

---

## State Management Visual Cues

**Recording States**:
- Idle: Neutral interface, record button prominent
- Recording: Red accent on borders, pulsing record button, timer active
- Paused: Yellow/amber indicators, timer frozen
- Processing: Spinner overlays, disabled controls

**Timeline States**:
- No clips: Empty state message with upload prompt
- Clips loaded: Timeline populated with blocks
- Rendering: Progress modal overlay, timeline locked
- Export complete: Success message with download CTA

---

## Responsive Considerations

**Desktop-First** (this is a creation tool):
- Minimum viewport: 1280px wide recommended
- Timeline requires horizontal space for usability
- Recording preview optimized for 16:9 aspect ratio

**Tablet Fallback** (1024px+):
- Stack sidebar panels vertically
- Simplified timeline with fewer tracks visible

**Mobile**: Show warning message recommending desktop use

---

## Icons

**Icon Library**: Heroicons (via CDN)
- Recording: Play, Pause, Stop circles
- Timeline: Scissors (trim), Arrows (move), Trash
- UI: Settings (cog), Menu (hamburger), Plus, X
- Status: CheckCircle, ExclamationCircle, InformationCircle

---

## Animation Guidelines

**Use Sparingly** - only for critical feedback:
- Recording button pulse (subtle, 2-second loop)
- Progress bar fill (linear transition)
- Playhead movement (smooth CSS transition)
- Modal fade-in/out (200ms duration)

**Avoid**:
- Clip drag animations (use browser default)
- Hover scale effects
- Page transitions
- Decorative animations

---

This design creates a focused, professional recording and editing environment that prioritizes usability and clarity over visual complexity. The interface stays out of the user's way during recording while providing powerful, intuitive editing tools when needed.