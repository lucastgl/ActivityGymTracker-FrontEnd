"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { Dumbbell, FileText, BarChart3, CalendarDays, Settings, Flame } from "lucide-react"
import type { ReactNode } from "react"

const NAV_ITEMS = [
  { href: "/ejercicios", label: "Hoy", icon: Dumbbell },
  { href: "/calendario", label: "Calendario", icon: CalendarDays },
  { href: "/ejercicios-db", label: "Ejercicios", icon: FileText },
  { href: "/informes", label: "Informes", icon: BarChart3 },
] as const

interface AppShellProps {
  children: ReactNode
  headerContent?: ReactNode
  stickyActionBar?: ReactNode
}

export function AppShell({ children, headerContent, stickyActionBar }: AppShellProps) {
  const pathname = usePathname()

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(href + "/")
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* ── Desktop Sidebar ── */}
      <aside className="sticky top-0 z-40 hidden h-screen w-56 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-4 py-5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
            <Flame className="size-4 text-primary-foreground" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-sm font-bold tracking-tight text-sidebar-foreground">Limit Breaker</span>
            <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">Tracker</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex flex-1 flex-col gap-1 px-3 pt-2">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-sidebar-accent text-primary"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                }`}
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Bottom settings */}
        <div className="border-t border-sidebar-border px-3 py-3">
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/50 hover:text-sidebar-foreground">
            <Settings className="size-4" />
            Ajustes
          </button>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="flex min-h-screen flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-background/90 px-4 py-3 backdrop-blur-md md:hidden">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-md bg-primary">
              <Flame className="size-3.5 text-primary-foreground" />
            </div>
            <span className="text-sm font-bold tracking-tight text-foreground">Limit Breaker</span>
          </div>
          <button className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <Settings className="size-4" />
          </button>
        </header>

        {/* Page-specific header */}
        {headerContent && (
          <div className="border-b border-border bg-background px-4 py-3">
            {headerContent}
          </div>
        )}

        {/* Page content */}
        <main className="flex-1 px-4 py-4 pb-20 md:px-6 md:pb-6">
          {children}
        </main>

        {/* StickyActionBar slot (above bottom nav) */}
        {stickyActionBar && (
          <div className="fixed bottom-14 left-0 right-0 z-30 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-md md:bottom-0 md:left-56">
            {stickyActionBar}
          </div>
        )}

        {/* Mobile Bottom Nav */}
        <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-border bg-background/95 px-2 py-2 backdrop-blur-md md:hidden">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 rounded-lg px-4 py-1.5 transition-colors ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <item.icon className="size-5" />
                <span className="text-[10px] font-medium">{item.label}</span>
                {active && <div className="mt-0.5 h-0.5 w-4 rounded-full bg-primary" />}
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
