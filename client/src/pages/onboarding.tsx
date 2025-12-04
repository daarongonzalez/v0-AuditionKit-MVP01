import { useState } from "react";
import { useLocation } from "wouter";
import { WizardLayout } from "@/components/onboarding/wizard-layout";
import { Header } from "@/components/recording/header";

const TOTAL_STEPS = 5;

interface StepContent {
  title: React.ReactNode;
  showBack: boolean;
  nextLabel?: string;
}

export default function Onboarding() {
  const [currentStep, setCurrentStep] = useState(1);
  const [, setLocation] = useLocation();

  const handleNext = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
    } else {
      setLocation("/record");
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const stepContent: Record<number, StepContent> = {
    1: {
      title: (
        <>
          Step 1: To get started, make a
          <br />
          copy of the audition{" "}
          <a
            href="#"
            className="text-accent underline underline-offset-4 hover:text-accent/80"
            data-testid="link-outline"
          >
            outline
          </a>
        </>
      ),
      showBack: false,
    },
    2: {
      title: (
        <>
          Step 2: Download / Navigate to our
          <br />
          official{" "}
          <a
            href="#"
            className="text-accent underline underline-offset-4 hover:text-accent/80"
            data-testid="link-slide-deck"
          >
            slide deck.
          </a>{" "}
          We value
          <br />
          visual storytelling, use the
          <br />
          preloaded images to teach.
        </>
      ),
      showBack: true,
    },
    3: {
      title: (
        <>
          Step 3: Write your script in your
          <br />
          audition outline. This will make
          <br />
          recording much easier!
        </>
      ),
      showBack: true,
    },
    4: {
      title: (
        <>
          Step 4: Get your demo environment
          <br />
          ready for recording!
        </>
      ),
      showBack: true,
    },
    5: {
      title: "Step 5: Start recording",
      showBack: true,
      nextLabel: "Go to Recorder",
    },
  };

  const step = stepContent[currentStep];

  return (
    <div className="min-h-screen flex flex-col bg-background" data-testid="onboarding-page">
      <Header />
      <WizardLayout
        step={currentStep}
        totalSteps={TOTAL_STEPS}
        title={step.title}
        showBack={step.showBack}
        showNext={true}
        onBack={handleBack}
        onNext={handleNext}
        nextLabel={step.nextLabel}
      />
    </div>
  );
}
