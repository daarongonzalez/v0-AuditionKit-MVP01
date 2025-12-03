import { Header } from "@/components/header"
import { ScreenRecorder } from "@/components/screen-recorder"

export default function RecorderPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <div className="flex-1 flex flex-col">
        {/* Welcome text */}
        <div className="text-center mt-6 mb-4">
          <p className="font-mono text-sm text-foreground">Welcome to the AuditionKit Recording Environment</p>
        </div>

        {/* Main card */}
        <div className="flex-1 mx-6 mb-6 rounded-2xl bg-card border border-border p-8 flex flex-col">
          <ScreenRecorder />
        </div>
      </div>
    </div>
  )
}
