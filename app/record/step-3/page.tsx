import { Header } from "@/components/header"
import { WizardLayout } from "@/components/wizard-layout"

export default function Step3Page() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <WizardLayout
        step={3}
        totalSteps={5}
        title={
          <>
            Step 3: Write your script in your
            <br />
            audition outline. This will make
            <br />
            recording much easier!
          </>
        }
        backHref="/record/step-2"
        nextHref="/record/step-4"
      />
    </div>
  )
}
