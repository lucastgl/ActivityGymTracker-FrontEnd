"use client"

import { useState } from "react"
import { AppShell } from "@/components/shell/app-shell"
import { CalendarGrid } from "@/components/ui-kit/calendar-grid"
import { DaySummaryModal } from "@/components/ui-kit/day-summary-modal"
import { MOCK_HISTORY } from "@/lib/mock-data"
import type { HistoricalDaySession } from "@/lib/types"
import { CalendarDays } from "lucide-react"

export default function CalendarioPage() {
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [summarySession, setSummarySession] = useState<HistoricalDaySession | null>(null)

  function handleSelectDate(date: string) {
    setSelectedDate(date)
    const session = MOCK_HISTORY.find((s) => s.date === date) || null
    setSummarySession(session)
    setSummaryOpen(true)
  }

  return (
    <AppShell
      headerContent={
        <div className="flex items-center gap-2">
          <CalendarDays className="size-5 text-primary" />
          <h1 className="text-lg font-bold text-foreground">Calendario</h1>
        </div>
      }
    >
      <div className="mx-auto max-w-3xl">
        <CalendarGrid
          sessions={MOCK_HISTORY}
          onSelectDate={handleSelectDate}
          selectedDate={selectedDate}
        />
      </div>

      <DaySummaryModal
        session={summarySession}
        selectedDate={selectedDate}
        open={summaryOpen}
        onOpenChange={setSummaryOpen}
      />
    </AppShell>
  )
}
