import { Film } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { StatusBadge } from "./status-badge";
import type { RecordingState } from "@shared/schema";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

interface HeaderProps {
  state?: RecordingState;
  showStatus?: boolean;
}

export function Header({ state = "idle", showStatus = true }: HeaderProps) {
  const [location] = useLocation();

  const navItems = [
    { label: "Record", href: "/record" },
    { label: "Edit", href: "/editor" },
    { label: "Submit", href: "#" },
  ];

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between px-6 py-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <Link href="/" className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
          <Film className="h-5 w-5 text-accent-foreground" />
        </div>
        <span className="font-mono text-xl font-medium" data-testid="text-logo">
          Audition Kit
        </span>
      </Link>

      <nav className="flex items-center gap-6">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "font-mono text-sm transition-colors",
              location === item.href || (location === "/" && item.href === "/record")
                ? "text-accent"
                : "text-muted-foreground hover:text-foreground"
            )}
            data-testid={`link-${item.label.toLowerCase()}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-3">
        {showStatus && <StatusBadge state={state} />}
        <ThemeToggle />
      </div>
    </header>
  );
}
