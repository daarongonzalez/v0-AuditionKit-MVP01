import { Header } from "@/components/header"
import { WizardLayout } from "@/components/wizard-layout"

export default function Step4Page() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <WizardLayout
        step={4}
        totalSteps={5}
        title={
          <>
            Step 4: Get your demo environment
            <br />
            ready for recording!
          </>
        }
        backHref="/record/step-3"
        nextHref="/record/step-5"
      />
    </div>
  )
}
