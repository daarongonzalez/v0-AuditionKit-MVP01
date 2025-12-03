import { Header } from "@/components/header"
import { TimelineEditor } from "@/components/timeline-editor"

export default function EditPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <div className="flex-1 flex flex-col">
        {/* Welcome text */}
        <div className="text-center mt-6 mb-4">
          <p className="font-mono text-sm text-foreground">Edit Your Recordings</p>
          <p className="font-mono text-sm text-muted-foreground mt-2">
            Arrange, trim, and combine your clips into your final audition video.
          </p>
        </div>

        {/* Main card */}
        <div className="flex-1 mx-6 mb-6 rounded-2xl bg-card border border-border p-6 flex flex-col">
          <TimelineEditor />
        </div>
      </div>
    </div>
  )
}
