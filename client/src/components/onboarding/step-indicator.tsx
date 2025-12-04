import { cn } from "@/lib/utils";

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

export function StepIndicator({ currentStep, totalSteps }: StepIndicatorProps) {
  return (
    <div className="flex items-center gap-3" data-testid="step-indicator">
      {Array.from({ length: totalSteps }, (_, i) => (
        <div
          key={i}
          data-testid={`step-dot-${i + 1}`}
          className={cn(
            "w-3 h-3 rounded-full transition-colors",
            i + 1 === currentStep
              ? "bg-primary"
              : i + 1 < currentStep
              ? "bg-primary/60"
              : "bg-primary/30"
          )}
        />
      ))}
    </div>
  );
}
