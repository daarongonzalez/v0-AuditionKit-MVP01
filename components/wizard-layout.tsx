"use client"

import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { StepIndicator } from "@/components/step-indicator"
import Link from "next/link"

interface WizardLayoutProps {
  step: number
  totalSteps: number
  title: ReactNode
  children?: ReactNode
  showBack?: boolean
  showNext?: boolean
  nextHref?: string
  backHref?: string
  nextLabel?: string
}

export function WizardLayout({
  step,
  totalSteps,
  title,
  children,
  showBack = true,
  showNext = true,
  nextHref,
  backHref,
  nextLabel = "Next",
}: WizardLayoutProps) {
  return (
    <div className="flex-1 flex flex-col">
      {/* Welcome text */}
      <div className="text-center mt-6 mb-4">
        <p className="font-mono text-sm text-foreground">
          Welcome to The Pluralsight
          <br />
          Audition Kit.
        </p>
        <p className="font-mono text-sm text-muted-foreground mt-3">
          We'll walk you through
          <br />
          every step of the Audition process.
        </p>
      </div>

      {/* Main card */}
      <div className="flex-1 mx-6 mb-6 rounded-2xl bg-card border border-border p-8 flex flex-col">
        {/* Goal sidebar */}
        <div className="self-start max-w-md border-l-2 border-muted-foreground/30 pl-4 mb-8">
          <p className="font-mono text-sm text-foreground/80">
            The goal of the audition is to check your ability to effectively teach with screen recordings and slide
            decks.
          </p>
        </div>

        {/* Step title */}
        <div className="text-center mb-6">
          <h2 className="font-mono text-2xl font-medium text-foreground text-balance">{title}</h2>
        </div>

        {/* Content area (placeholder for images/videos) */}
        <div className="flex-1 flex items-center justify-center mb-8">
          {children || (
            <div
              className="w-full max-w-2xl aspect-video rounded-lg bg-muted/20 border border-border"
              style={{
                backgroundImage: "repeating-conic-gradient(oklch(0.3 0.04 280) 0% 25%, oklch(0.25 0.04 280) 0% 50%)",
                backgroundSize: "32px 32px",
              }}
            />
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-center gap-4">
          {showBack && step > 1 && backHref && (
            <Button
              asChild
              variant="secondary"
              className="font-mono px-8 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Link href={backHref}>Back</Link>
            </Button>
          )}

          <StepIndicator currentStep={step} totalSteps={totalSteps} />

          {showNext && nextHref && (
            <Button asChild className="font-mono px-8 bg-primary text-primary-foreground hover:bg-primary/90">
              <Link href={nextHref}>{nextLabel}</Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
