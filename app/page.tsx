import { Header } from "@/components/header"
import { WizardLayout } from "@/components/wizard-layout"
import Link from "next/link"

export default function Step1Page() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <WizardLayout
        step={1}
        totalSteps={5}
        title={
          <>
            Step 1: To get started, make a<br />
            copy of the audition{" "}
            <Link href="#" className="text-accent underline underline-offset-4 hover:text-accent/80">
              outline
            </Link>
          </>
        }
        showBack={false}
        nextHref="/record/step-2"
      />
    </div>
  )
}
