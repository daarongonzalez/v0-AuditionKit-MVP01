import { Header } from "@/components/header"
import { WizardLayout } from "@/components/wizard-layout"
import Link from "next/link"

export default function Step2Page() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <WizardLayout
        step={2}
        totalSteps={5}
        title={
          <>
            Step 2: Download / Navigate to our
            <br />
            official{" "}
            <Link href="#" className="text-accent underline underline-offset-4 hover:text-accent/80">
              slide deck.
            </Link>{" "}
            We value
            <br />
            visual storytelling, use the
            <br />
            preloaded images to teach.
          </>
        }
        backHref="/"
        nextHref="/record/step-3"
      />
    </div>
  )
}
