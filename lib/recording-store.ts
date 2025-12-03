import { create } from "zustand"

export interface Clip {
  id: string
  blob: Blob
  url: string
  duration: number
  label: string
  start?: number
  end?: number
  order?: number
}

interface RecordingStore {
  clips: Clip[]
  addClip: (clip: Clip) => void
  removeClip: (id: string) => void
  updateClip: (id: string, updates: Partial<Clip>) => void
  reorderClips: (fromIndex: number, toIndex: number) => void
  clearClips: () => void
}

export const useRecordingStore = create<RecordingStore>((set) => ({
  clips: [],

  addClip: (clip) =>
    set((state) => ({
      clips: [...state.clips, { ...clip, order: state.clips.length }],
    })),

  removeClip: (id) =>
    set((state) => ({
      clips: state.clips.filter((c) => c.id !== id),
    })),

  updateClip: (id, updates) =>
    set((state) => ({
      clips: state.clips.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    })),

  reorderClips: (fromIndex, toIndex) =>
    set((state) => {
      const clips = [...state.clips]
      const [removed] = clips.splice(fromIndex, 1)
      clips.splice(toIndex, 0, removed)
      return { clips: clips.map((c, i) => ({ ...c, order: i })) }
    }),

  clearClips: () => set({ clips: [] }),
}))
