"use client"

import { useState, useMemo, useCallback, useEffect } from "react"
import { ChevronLeft, ChevronRight, AlertTriangle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { HistoricalDaySession } from "@/lib/types"

// ── helpers ──────────────────────────────────────────────────────
function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}
function startOfWeekOffset(year: number, month: number) {
  // 0=Sun → Monday-based: shift so Mon=0
  return (new Date(year, month, 1).getDay() + 6) % 7
}
function fmt(d: Date) {
  return d.toISOString().split("T")[0]
}
function isSame(a: string, b: string) {
  return a === b
}
const WEEKDAYS = ["Lun", "Mar", "Mie", "Jue", "Vie", "Sab", "Dom"]
const MONTH_NAMES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"]

// ── Day info derived from sessions ──────────────────────────────
export interface DayInfo {
  date: string
  hasGym: boolean
  hasRun: boolean
  status: "completado" | "borrador" | null
  hasInjury: boolean
}

function buildDayMap(sessions: HistoricalDaySession[]): Map<string, DayInfo> {
  const map = new Map<string, DayInfo>()
  for (const s of sessions) {
    map.set(s.date, {
      date: s.date,
      hasGym: s.exercises.length > 0,
      hasRun: !!s.running,
      status: s.status,
      hasInjury: s.injuryMode,
    })
  }
  return map
}

// ── DayCell sub-component ────────────────────────────────────────
function DayCell({
  day,
  dateStr,
  info,
  isToday,
  isSelected,
  onClick,
}: {
  day: number
  dateStr: string
  info: DayInfo | undefined
  isToday: boolean
  isSelected: boolean
  onClick: (d: string) => void
}) {
  return (
    <button
      onClick={() => onClick(dateStr)}
      className={`relative flex flex-col items-center gap-0.5 rounded-lg py-1.5 text-xs transition-colors md:py-2 ${
        isSelected
          ? "bg-primary/15 ring-1 ring-primary"
          : isToday
          ? "bg-muted/50"
          : "hover:bg-muted/30"
      }`}
    >
      <span className={`font-medium ${isToday ? "text-primary" : "text-foreground"}`}>{day}</span>
      {/* Chips row */}
      {info && (
        <div className="flex items-center gap-0.5">
          {info.hasGym && <span className="size-1.5 rounded-full bg-primary" />}
          {info.hasRun && <span className="size-1.5 rounded-full bg-gold" />}
        </div>
      )}
      {/* Status dot */}
      {info?.status && (
        <span className={`absolute right-1 top-1 size-1.5 rounded-full ${
          info.status === "completado" ? "bg-success" : "bg-warning"
        }`} />
      )}
      {/* Injury icon */}
      {info?.hasInjury && (
        <AlertTriangle className="absolute left-0.5 top-0.5 size-2.5 text-warning" />
      )}
    </button>
  )
}

// ── Agenda Row ───────────────────────────────────────────────────
function AgendaRow({ info, onClick }: { info: DayInfo; onClick: (d: string) => void }) {
  const d = new Date(info.date + "T12:00:00")
  const dayName = d.toLocaleDateString("es-ES", { weekday: "short" })
  const dayNum = d.getDate()
  const monthName = d.toLocaleDateString("es-ES", { month: "short" })

  return (
    <button onClick={() => onClick(info.date)} className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5 text-left transition-colors hover:bg-muted/30">
      <div className="flex w-12 flex-col items-center">
        <span className="text-[10px] uppercase text-muted-foreground">{dayName}</span>
        <span className="text-lg font-bold text-foreground">{dayNum}</span>
        <span className="text-[10px] text-muted-foreground">{monthName}</span>
      </div>
      <div className="h-8 w-px bg-border" />
      <div className="flex flex-1 flex-wrap items-center gap-1.5">
        {info.hasGym && <Badge className="bg-primary/15 text-primary text-[10px] px-2 py-0">Gym</Badge>}
        {info.hasRun && <Badge className="bg-gold/15 text-gold text-[10px] px-2 py-0">Run</Badge>}
        {info.hasInjury && <Badge className="bg-warning/15 text-warning text-[10px] px-2 py-0"><AlertTriangle className="mr-0.5 size-2.5" />Lesion</Badge>}
      </div>
      <span className={`size-2 rounded-full ${info.status === "completado" ? "bg-success" : "bg-warning"}`} />
    </button>
  )
}

// ── Main CalendarGrid ────────────────────────────────────────────
interface CalendarGridProps {
  sessions: HistoricalDaySession[]
  onSelectDate: (date: string) => void
  selectedDate?: string | null
}

export function CalendarGrid({ sessions, onSelectDate, selectedDate }: CalendarGridProps) {
  // Use a fixed fallback for SSR (Feb 2026), then correct on mount to avoid hydration mismatch
  const [today, setToday] = useState("2026-02-19")
  const [year, setYear] = useState(2026)
  const [month, setMonth] = useState(1) // Feb = 1 (0-indexed)
  const [view, setView] = useState<"mes" | "agenda">("mes")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const now = new Date()
    setToday(fmt(now))
    setYear(now.getFullYear())
    setMonth(now.getMonth())
    setMounted(true)
  }, [])

  const dayMap = useMemo(() => buildDayMap(sessions), [sessions])

  const prevMonth = useCallback(() => {
    if (month === 0) { setMonth(11); setYear(year - 1) } else setMonth(month - 1)
  }, [month, year])

  const nextMonth = useCallback(() => {
    if (month === 11) { setMonth(0); setYear(year + 1) } else setMonth(month + 1)
  }, [month, year])

  // Month grid
  const numDays = daysInMonth(year, month)
  const offset = startOfWeekOffset(year, month)

  // Agenda list: sessions in current month, sorted desc
  const agendaItems = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, "0")}`
    return Array.from(dayMap.values())
      .filter((d) => d.date.startsWith(prefix))
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [dayMap, year, month])

  if (!mounted) {
    return <div className="flex min-h-[280px] items-center justify-center text-xs text-muted-foreground">Cargando calendario...</div>
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Header row: arrows + month/year + Mes/Agenda toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"><ChevronLeft className="size-4" /></button>
          <span className="min-w-[130px] text-center text-sm font-bold text-foreground">{MONTH_NAMES[month]} {year}</span>
          <button onClick={nextMonth} className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"><ChevronRight className="size-4" /></button>
        </div>
        {/* Mobile toggle */}
        <div className="flex rounded-lg border border-border bg-muted/30 p-0.5 md:hidden">
          <button onClick={() => setView("mes")} className={`rounded-md px-2.5 py-1 text-[10px] font-medium transition-colors ${view === "mes" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>Mes</button>
          <button onClick={() => setView("agenda")} className={`rounded-md px-2.5 py-1 text-[10px] font-medium transition-colors ${view === "agenda" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>Agenda</button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-primary" />Gym</span>
        <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-gold" />Run</span>
        <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-success" />Completado</span>
        <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-warning" />Borrador</span>
        <span className="flex items-center gap-1"><AlertTriangle className="size-2.5 text-warning" />Lesion</span>
      </div>

      {/* Desktop always shows month grid; mobile respects toggle */}
      <div className={view === "mes" ? "block" : "hidden md:block"}>
        {/* Weekday header */}
        <div className="grid grid-cols-7 gap-px">
          {WEEKDAYS.map((w) => (
            <div key={w} className="py-1.5 text-center text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{w}</div>
          ))}
        </div>
        {/* Day cells */}
        <div className="grid grid-cols-7 gap-px">
          {Array.from({ length: offset }, (_, i) => <div key={`e-${i}`} />)}
          {Array.from({ length: numDays }, (_, i) => {
            const day = i + 1
            const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
            return (
              <DayCell
                key={day}
                day={day}
                dateStr={dateStr}
                info={dayMap.get(dateStr)}
                isToday={isSame(dateStr, today)}
                isSelected={!!selectedDate && isSame(dateStr, selectedDate)}
                onClick={onSelectDate}
              />
            )
          })}
        </div>
      </div>

      {/* Agenda view (mobile only) */}
      <div className={view === "agenda" ? "flex flex-col gap-2 md:hidden" : "hidden"}>
        {agendaItems.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">Sin sesiones este mes.</p>
        ) : (
          agendaItems.map((info) => (
            <AgendaRow key={info.date} info={info} onClick={onSelectDate} />
          ))
        )}
      </div>
    </div>
  )
}
