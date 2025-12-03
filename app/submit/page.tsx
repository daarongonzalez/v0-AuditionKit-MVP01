import { Header } from "@/components/header"
import { SubmitForm } from "@/components/submit-form"

export default function SubmitPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <div className="flex-1 flex flex-col">
        {/* Welcome text */}
        <div className="text-center mt-6 mb-4">
          <p className="font-mono text-sm text-foreground">Submit Your Audition</p>
          <p className="font-mono text-sm text-muted-foreground mt-2">Review your recordings and submit when ready.</p>
        </div>

        {/* Main card */}
        <div className="flex-1 mx-6 mb-6 rounded-2xl bg-card border border-border p-8 flex flex-col items-center justify-center">
          <SubmitForm />
        </div>
      </div>
    </div>
  )
}
