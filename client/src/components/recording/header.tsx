import { Film, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { StatusBadge } from "./status-badge";
import type { RecordingState } from "@shared/schema";
import { Link, useLocation } from "wouter";

interface HeaderProps {
  state?: RecordingState;
  showStatus?: boolean;
}

export function Header({ state = "idle", showStatus = true }: HeaderProps) {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-full items-center justify-between gap-4 px-6">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
              <Film className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold" data-testid="text-logo">AuditionKit</span>
          </Link>
        </div>

        <nav className="flex items-center gap-1">
          <Link href="/">
            <Button
              variant={location === "/" ? "secondary" : "ghost"}
              size="sm"
              data-testid="link-studio"
            >
              Recording Studio
            </Button>
          </Link>
          <Link href="/editor">
            <Button
              variant={location === "/editor" ? "secondary" : "ghost"}
              size="sm"
              data-testid="link-editor"
            >
              Video Editor
            </Button>
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {showStatus && <StatusBadge state={state} />}
          <ThemeToggle />
          <Button variant="ghost" size="icon" data-testid="button-settings">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
