"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

export function Header() {
  const pathname = usePathname()

  const navItems = [
    { label: "Record", href: "/" },
    { label: "Edit", href: "/edit" },
    { label: "Submit", href: "/submit" },
  ]

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-border">
      <Link href="/" className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
          <div className="w-6 h-6 bg-accent rounded" />
        </div>
        <span className="font-mono text-xl font-medium text-foreground">Audition Kit</span>
      </Link>

      <nav className="flex items-center gap-6">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "font-mono text-sm transition-colors",
              pathname === item.href || (item.href === "/" && pathname.startsWith("/record"))
                ? "text-accent"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
