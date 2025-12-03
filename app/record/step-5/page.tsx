import { Header } from "@/components/header"
import { WizardLayout } from "@/components/wizard-layout"

export default function Step5Page() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <WizardLayout
        step={5}
        totalSteps={5}
        title="Step 5: Start recording"
        backHref="/record/step-4"
        nextHref="/record/recorder"
        nextLabel="Go to Recorder"
      />
    </div>
  )
}
