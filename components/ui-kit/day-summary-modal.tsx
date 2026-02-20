"use client"

import { useState } from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Dumbbell, Timer, AlertTriangle, ArrowRight, X, ChevronDown, Inbox } from "lucide-react"
import type { HistoricalDaySession, HistoricalSessionExercise } from "@/lib/types"

interface DaySummaryModalProps {
  session: HistoricalDaySession | null
  /** When session is null but date is set, show empty state for that date */
  selectedDate?: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function formatDate(iso: string) {
  const d = new Date(iso + "T12:00:00")
  return d.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
}

function bestSet(ex: HistoricalSessionExercise) {
  let best = { w: 0, r: 0 }
  for (const s of ex.sets) {
    const w = s.weightKg || 0
    const r = s.reps || 0
    if (w * r > best.w * best.r) best = { w, r }
  }
  return best.w > 0 ? `${best.w} kg x ${best.r}` : null
}

function formatSetLine(s: HistoricalSessionExercise["sets"][number], idx: number) {
  if (s.type === "dropset") {
    const main = `${s.weightKg ?? "-"}x${s.reps ?? "-"}`
    const drops = s.drops.map((d) => `${d.weightKg ?? "-"}x${d.reps ?? "-"}`).join(" / ")
    return `Set ${idx + 1} (drop): ${main} / ${drops}`
  }
  return `Set ${idx + 1}: ${s.weightKg ?? "-"} kg x ${s.reps ?? "-"}`
}

/* ── Expandable exercise row ─────────────────────────────────── */
function ExerciseRow({ ex }: { ex: HistoricalSessionExercise }) {
  const [open, setOpen] = useState(false)
  const totalSets = ex.sets.length
  const best = bestSet(ex)

  return (
    <div className="rounded-lg border border-border bg-card">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between p-2.5 text-left"
      >
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-foreground">{ex.name}</span>
          <div className="flex flex-wrap gap-1">
            <Badge variant="outline" className="text-[9px]">{ex.categoryMuscle}</Badge>
            <Badge variant="outline" className="text-[9px]">{ex.equipment}</Badge>
            {ex.laterality === "unilateral" && <Badge variant="outline" className="text-[9px]">uni</Badge>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex flex-col items-end gap-0.5">
            <span className="text-xs font-medium text-foreground">{totalSets} series</span>
            {best && <span className="text-[10px] text-muted-foreground">Mejor: {best}</span>}
          </div>
          <ChevronDown className={`size-3.5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
        </div>
      </button>
      {open && (
        <div className="flex flex-col gap-1 border-t border-border px-2.5 py-2">
          {ex.sets.map((s, idx) => (
            <span key={idx} className="font-mono text-[11px] text-muted-foreground">{formatSetLine(s, idx)}</span>
          ))}
        </div>
      )}
    </div>
  )
}

/* ── Split row with expandable list ──────────────────────────── */
function SplitsSection({ splits, comment }: { splits: { distanceKm: number; time: string; pace: string }[]; comment: string }) {
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? splits : splits.slice(0, 3)
  const hasMore = splits.length > 3

  return (
    <div className="mt-3 flex flex-col gap-1">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Parciales</p>
      {visible.map((sp, idx) => (
        <div key={idx} className="flex items-center justify-between rounded-md border border-border bg-card px-2.5 py-1.5 text-xs">
          <span className="text-muted-foreground">#{idx + 1} ({sp.distanceKm} km)</span>
          <span className="font-medium text-foreground">{sp.time} - {sp.pace} min/km</span>
        </div>
      ))}
      {hasMore && !showAll && (
        <button onClick={() => setShowAll(true)} className="mt-1 text-[11px] font-medium text-primary hover:underline">
          Ver todos ({splits.length})
        </button>
      )}
      {comment && <p className="mt-1 text-xs italic text-muted-foreground">{comment}</p>}
    </div>
  )
}

/* ── Main Modal ──────────────────────────────────────────────── */
export function DaySummaryModal({ session, selectedDate, open, onOpenChange }: DaySummaryModalProps) {
  const dateToShow = session?.date || selectedDate
  if (!dateToShow) return null

  const hasGym = session ? session.exercises.length > 0 : false
  const hasRun = session ? !!session.running : false
  const isEmpty = !session || (!hasGym && !hasRun)

  /* Gym totals */
  const gymTotalSets = session ? session.exercises.reduce((a, e) => a + e.sets.length, 0) : 0
  const gymDropsets = session ? session.exercises.reduce((a, e) => a + e.sets.filter((s) => s.type === "dropset").length, 0) : 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-card text-card-foreground sm:max-w-lg max-sm:inset-0 max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:h-full max-sm:max-h-full max-sm:w-full max-sm:max-w-full max-sm:border-0">
        {/* Header */}
        <DialogHeader className="flex-row items-start justify-between gap-4 space-y-0">
          <div className="flex flex-col gap-1.5">
            <DialogTitle className="text-balance text-base capitalize">{formatDate(dateToShow)}</DialogTitle>
            {session && (
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge className={`text-[10px] px-2 py-0 ${session.status === "completado" ? "bg-success/15 text-success" : "bg-warning/15 text-warning"}`}>
                  {session.status === "completado" ? "Completado" : "Borrador"}
                </Badge>
                {hasGym && <Badge className="bg-primary/15 text-primary text-[10px] px-2 py-0">Gym</Badge>}
                {hasRun && <Badge className="bg-gold/15 text-gold text-[10px] px-2 py-0">Run</Badge>}
                {session.injuryMode && (
                  <Badge className="bg-warning/15 text-warning text-[10px] px-2 py-0">
                    <AlertTriangle className="mr-0.5 size-2.5" />Lesion
                  </Badge>
                )}
              </div>
            )}
          </div>
          <DialogClose className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <X className="size-4" />
            <span className="sr-only">Cerrar</span>
          </DialogClose>
        </DialogHeader>

        {/* ── Empty state ── */}
        {isEmpty && (
          <div className="flex flex-col items-center gap-3 py-10">
            <div className="flex size-12 items-center justify-center rounded-full bg-muted/50">
              <Inbox className="size-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">Sin entrenamientos registrados</p>
            <Link href={`/ejercicios?date=${dateToShow}`}>
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary-hover">
                Registrar en este dia
                <ArrowRight className="ml-1.5 size-3.5" />
              </Button>
            </Link>
          </div>
        )}

        {/* ── Collapsible sections ── */}
        {!isEmpty && (
          <Accordion type="multiple" defaultValue={["gym", "run"]} className="mt-2 flex flex-col gap-2">
            {/* Musculacion */}
            {hasGym && session && (
              <AccordionItem value="gym" className="rounded-lg border border-border bg-background/50 px-3">
                <AccordionTrigger className="py-3 text-sm font-semibold text-foreground hover:no-underline">
                  <span className="flex items-center gap-2">
                    <Dumbbell className="size-4 text-primary" />
                    Musculacion
                    <Badge variant="outline" className="text-[10px] ml-1">{session.exercises.length} ej.</Badge>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-3">
                  <div className="flex flex-col gap-2">
                    {session.exercises.map((ex, i) => (
                      <ExerciseRow key={i} ex={ex} />
                    ))}
                  </div>
                  {/* Totals */}
                  <div className="mt-3 flex items-center gap-4 rounded-lg bg-muted/30 px-3 py-2">
                    <span className="text-[10px] text-muted-foreground">{session.exercises.length} ejercicios</span>
                    <span className="text-[10px] text-muted-foreground">{gymTotalSets} series totales</span>
                    {gymDropsets > 0 && <span className="text-[10px] text-muted-foreground">{gymDropsets} dropsets</span>}
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}

            {/* Running */}
            {hasRun && session?.running && (
              <AccordionItem value="run" className="rounded-lg border border-border bg-background/50 px-3">
                <AccordionTrigger className="py-3 text-sm font-semibold text-foreground hover:no-underline">
                  <span className="flex items-center gap-2">
                    <Timer className="size-4 text-gold" />
                    Running
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-3">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-lg border border-border bg-card p-2.5 text-center">
                      <p className="text-[10px] text-muted-foreground">Distancia</p>
                      <p className="text-base font-bold text-foreground">{session.running.distanceKm} km</p>
                    </div>
                    <div className="rounded-lg border border-border bg-card p-2.5 text-center">
                      <p className="text-[10px] text-muted-foreground">Duracion</p>
                      <p className="text-base font-bold text-foreground">{session.running.durationTotal}</p>
                    </div>
                    <div className="rounded-lg border border-border bg-card p-2.5 text-center">
                      <p className="text-[10px] text-muted-foreground">Pace avg</p>
                      <p className="text-base font-bold text-foreground">{session.running.paceAvg}</p>
                    </div>
                  </div>
                  {session.running.splits.length > 0 && (
                    <SplitsSection splits={session.running.splits} comment={session.running.comment} />
                  )}
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
        )}

        {/* Action */}
        {!isEmpty && (
          <div className="mt-4">
            <Link href={`/ejercicios?date=${dateToShow}`}>
              <Button className="w-full bg-primary text-primary-foreground hover:bg-primary-hover">
                <Dumbbell className="mr-2 size-4" />
                Ir a Ejercicios del dia
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </Link>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
