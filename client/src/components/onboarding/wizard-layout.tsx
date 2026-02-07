import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { StepIndicator } from "./step-indicator";

interface WizardLayoutProps {
  step: number;
  totalSteps: number;
  title: ReactNode;
  children?: ReactNode;
  showBack?: boolean;
  showNext?: boolean;
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
}

export function WizardLayout({
  step,
  totalSteps,
  title,
  children,
  showBack = true,
  showNext = true,
  onBack,
  onNext,
  nextLabel = "Next",
}: WizardLayoutProps) {
  return (
    <div className="flex-1 flex flex-col bg-[140F26]">
      <div className="text-center mt-6 mb-4">
        <p className="font-mono text-sm text-foreground">
          Welcome to The Pluralsight
          <br />
          Audition Kit.
        </p>
        <p className="font-mono text-sm text-muted-foreground mt-3">
          The goal of the audition is to check your ability to effectively
          <br />
          teach with screen recordings and slide decks.
        </p>
      </div>
      <div className="flex-1 mx-6 mb-6 rounded-2xl border border-border p-8 flex flex-col bg-[#272148] relative">
        {showBack && step > 1 && onBack && (
          <button
            onClick={onBack}
            className="absolute top-4 left-4 text-foreground/60 hover-elevate rounded-md p-1"
            data-testid="button-back-arrow"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}

        <div className="text-center mb-6">
          <h2 className="font-mono text-2xl font-medium text-foreground text-balance" data-testid="step-title">
            {title}
          </h2>
        </div>

        <div className="flex-1 flex items-center justify-center mb-8">
          {children || (
            <div
              className="w-full max-w-2xl aspect-video rounded-lg bg-muted/20 border border-border"
              style={{
                backgroundImage:
                  "repeating-conic-gradient(hsl(270 15% 25%) 0% 25%, hsl(270 15% 20%) 0% 50%)",
                backgroundSize: "32px 32px",
              }}
              data-testid="placeholder-image"
            />
          )}
        </div>

        <div className="flex items-center justify-center gap-4">
          {showBack && step > 1 && onBack && (
            <Button
              onClick={onBack}
              className="font-mono px-8"
              data-testid="button-back"
            >
              Back
            </Button>
          )}

          <StepIndicator currentStep={step} totalSteps={totalSteps} />

          {showNext && onNext && (
            <Button
              onClick={onNext}
              className="font-mono px-8 bg-[#FF005E]"
              data-testid="button-next"
            >
              {nextLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
