"use client"

import { useState, useMemo } from "react"
import { AppShell } from "@/components/shell/app-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { Info, TrendingUp, TrendingDown, Minus, Eye } from "lucide-react"
import { MOCK_HISTORY, MOCK_MEASUREMENTS } from "@/lib/mock-data"
import type { HistoricalDaySession, BodyMeasurement } from "@/lib/types"

function computePaceFromDuration(distKm: number, dur: string): string {
  const p = dur.split(":").map(Number)
  const secs = (p[0] || 0) * 3600 + (p[1] || 0) * 60 + (p[2] || 0)
  if (!distKm || distKm <= 0 || secs <= 0) return "--:--"
  const paceS = secs / distKm
  return `${Math.floor(paceS / 60)}:${String(Math.floor(paceS % 60)).padStart(2, "0")}`
}

function paceToSeconds(pace: string): number {
  const p = pace.split(":").map(Number)
  return (p[0] || 0) * 60 + (p[1] || 0)
}

// ── Page ─────────────────────────────────────────────────────────
export default function InformesPage() {
  const earliest = MOCK_MEASUREMENTS.length > 0 ? MOCK_MEASUREMENTS[0].date : new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0]
  const today = new Date().toISOString().split("T")[0]
  const [desde, setDesde] = useState(earliest)
  const [hasta, setHasta] = useState(today)
  const [excludeInjury, setExcludeInjury] = useState(true)
  const [onlyCompleted, setOnlyCompleted] = useState(true)
  const [splitsModal, setSplitsModal] = useState<HistoricalDaySession | null>(null)

  const filtered = useMemo(() => {
    return MOCK_HISTORY.filter((s) => {
      if (s.date < desde || s.date > hasta) return false
      if (excludeInjury && s.injuryMode) return false
      if (onlyCompleted && s.status !== "completado") return false
      return true
    })
  }, [desde, hasta, excludeInjury, onlyCompleted])

  const measurements = useMemo(() => MOCK_MEASUREMENTS.filter((m) => m.date >= desde && m.date <= hasta), [desde, hasta])

  // Running KPIs
  const runningSessions = filtered.filter((s) => s.running)
  const totalKm = runningSessions.reduce((acc, s) => acc + (s.running?.distanceKm || 0), 0)
  const avgPace = runningSessions.length > 0 ? (() => {
    const totalSecs = runningSessions.reduce((acc, s) => acc + paceToSeconds(s.running?.paceAvg || "0:00"), 0)
    const avg = totalSecs / runningSessions.length
    return `${Math.floor(avg / 60)}:${String(Math.floor(avg % 60)).padStart(2, "0")}`
  })() : "--:--"
  const allSplits = runningSessions.flatMap((s) => s.running?.splits || [])
  const best1k = allSplits.filter((sp) => sp.distanceKm === 1).reduce((best, sp) => { const s = paceToSeconds(sp.pace); return s < best ? s : best }, Infinity)
  const best1kStr = best1k < Infinity ? `${Math.floor(best1k / 60)}:${String(Math.floor(best1k % 60)).padStart(2, "0")}` : "--:--"

  // PR by muscle
  const prByMuscle = useMemo(() => {
    const map: Record<string, { name: string; kg: number; reps: number; equipment: string; laterality: string }[]> = {}
    for (const s of filtered) {
      for (const ex of s.exercises) {
        if (!map[ex.categoryMuscle]) map[ex.categoryMuscle] = []
        for (const set of ex.sets) {
          if (set.weightKg && set.weightKg > 0) {
            map[ex.categoryMuscle].push({ name: ex.name, kg: set.weightKg, reps: set.reps || 0, equipment: ex.equipment, laterality: ex.laterality })
          }
        }
      }
    }
    const result: Record<string, { name: string; kg: number; reps: number; equipment: string; laterality: string }[]> = {}
    for (const [muscle, entries] of Object.entries(map)) {
      result[muscle] = entries.sort((a, b) => b.kg - a.kg).slice(0, 3)
    }
    return result
  }, [filtered])

  // Best set by muscle (weight x reps)
  const bestSetByMuscle = useMemo(() => {
    const map: Record<string, { name: string; kg: number; reps: number; score: number; equipment: string }[]> = {}
    for (const s of filtered) {
      for (const ex of s.exercises) {
        if (!map[ex.categoryMuscle]) map[ex.categoryMuscle] = []
        for (const set of ex.sets) {
          if (set.weightKg && set.reps) {
            map[ex.categoryMuscle].push({ name: ex.name, kg: set.weightKg, reps: set.reps, score: set.weightKg * set.reps, equipment: ex.equipment })
          }
        }
      }
    }
    const result: Record<string, typeof map[string]> = {}
    for (const [muscle, entries] of Object.entries(map)) {
      result[muscle] = entries.sort((a, b) => b.score - a.score).slice(0, 3)
    }
    return result
  }, [filtered])

  // Latest measurement
  const latest = measurements[measurements.length - 1]
  const prev = measurements.length >= 2 ? measurements[measurements.length - 2] : null
  const fatDelta = latest && prev ? +(latest.fatPercent - prev.fatPercent).toFixed(1) : null
  const muscleDelta = latest && prev ? +(latest.musclePercent - prev.musclePercent).toFixed(1) : null

  const header = (
    <div className="flex flex-col gap-3">
      <h1 className="text-lg font-bold text-foreground">Informes</h1>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="text-[10px] text-muted-foreground">Desde</label><Input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className="mt-0.5 h-8 w-full bg-muted/30 text-xs" /></div>
        <div><label className="text-[10px] text-muted-foreground">Hasta</label><Input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className="mt-0.5 h-8 w-full bg-muted/30 text-xs" /></div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2"><Switch id="excl-injury" checked={excludeInjury} onCheckedChange={setExcludeInjury} /><Label htmlFor="excl-injury" className="text-xs text-muted-foreground">Excluir lesion</Label></div>
        <div className="flex items-center gap-2"><Switch id="only-comp" checked={onlyCompleted} onCheckedChange={setOnlyCompleted} /><Label htmlFor="only-comp" className="text-xs text-muted-foreground">Solo completadas</Label></div>
      </div>
      <p className="text-[10px] text-muted-foreground">Por defecto: desde ultima medicion hasta hoy.</p>
    </div>
  )

  return (
    <AppShell headerContent={header}>
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        {/* Running Card */}
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="mb-3 text-base font-bold text-card-foreground">Running</h3>
          {runningSessions.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Sin sesiones de running en este periodo.</p>
          ) : (
            <>
              <div className="mb-4 grid grid-cols-2 gap-3">
                {[{ label: "KM totales", value: totalKm.toFixed(1) }, { label: "Pace promedio", value: avgPace + " min/km" }, { label: "Mejor 1K", value: best1kStr }, { label: "Sesiones", value: String(runningSessions.length) }].map((kpi) => (
                  <div key={kpi.label} className="rounded-lg border border-border bg-background/50 p-3 text-center">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{kpi.label}</p>
                    <p className="mt-1 text-lg font-bold text-foreground">{kpi.value}</p>
                  </div>
                ))}
              </div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Sesiones recientes</p>
              <div className="flex flex-col gap-2">
                {runningSessions.slice(0, 5).map((s) => (
                  <div key={s.date} className="flex items-center justify-between rounded-lg border border-border bg-background/50 p-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">{s.date}</p>
                      <p className="text-xs text-muted-foreground">{s.running?.distanceKm}km - {s.running?.durationTotal} - {s.running?.paceAvg} min/km</p>
                    </div>
                    {(s.running?.splits?.length ?? 0) > 0 && (
                      <button onClick={() => setSplitsModal(s)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"><Eye className="size-4" /></button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* PR by Muscle */}
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="mb-3 text-base font-bold text-card-foreground">Top PR por categoria (Top 3)</h3>
          {Object.keys(prByMuscle).length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Sin datos de ejercicios en este periodo.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {Object.entries(prByMuscle).map(([muscle, entries]) => (
                <div key={muscle}>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{muscle}</p>
                  {entries.map((e, i) => (
                    <div key={i} className="flex items-center justify-between py-1.5">
                      <div className="flex items-center gap-2">
                        <span className="flex size-5 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">{i + 1}</span>
                        <span className="text-sm text-foreground">{e.name}</span>
                        <Badge variant="outline" className="text-[10px]">{e.equipment}</Badge>
                        {e.laterality === "unilateral" && <Badge variant="outline" className="text-[10px]">uni</Badge>}
                      </div>
                      <span className="text-sm font-semibold text-foreground">{e.kg}kg x {e.reps}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Best Set by Muscle */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="mb-3 flex items-center gap-2">
            <h3 className="text-base font-bold text-card-foreground">Mejor set por categoria (Top 3)</h3>
            <span title="Mejor set = peso x reps mas alto del periodo"><Info className="size-3.5 text-muted-foreground" /></span>
          </div>
          {Object.keys(bestSetByMuscle).length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Sin datos de ejercicios en este periodo.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {Object.entries(bestSetByMuscle).map(([muscle, entries]) => (
                <div key={muscle}>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{muscle}</p>
                  {entries.map((e, i) => (
                    <div key={i} className="flex items-center justify-between py-1.5">
                      <div className="flex items-center gap-2">
                        <span className="flex size-5 items-center justify-center rounded-full bg-accent/20 text-[10px] font-bold text-accent">{i + 1}</span>
                        <span className="text-sm text-foreground">{e.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-semibold text-foreground">{e.kg}kg x {e.reps}</span>
                        <span className="ml-1 text-[10px] text-muted-foreground">({e.score})</span>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Measurements Card */}
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="mb-3 text-base font-bold text-card-foreground">Mediciones</h3>
          {measurements.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Sin mediciones en este periodo.</p>
          ) : (
            <>
              {latest && (
                <div className="mb-4 grid grid-cols-3 gap-3">
                  <div className="rounded-lg border border-border bg-background/50 p-3 text-center">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Peso</p>
                    <p className="mt-1 text-lg font-bold text-foreground">{latest.weightKg} kg</p>
                  </div>
                  <div className="rounded-lg border border-border bg-background/50 p-3 text-center">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">% Grasa</p>
                    <p className="mt-1 text-lg font-bold text-foreground">{latest.fatPercent}%</p>
                    {fatDelta !== null && <div className="mt-0.5 flex items-center justify-center gap-0.5">{fatDelta < 0 ? <TrendingDown className="size-3 text-success" /> : fatDelta > 0 ? <TrendingUp className="size-3 text-primary" /> : <Minus className="size-3 text-muted-foreground" />}<span className={`text-[10px] font-medium ${fatDelta < 0 ? "text-success" : fatDelta > 0 ? "text-primary" : "text-muted-foreground"}`}>{fatDelta > 0 ? "+" : ""}{fatDelta}%</span></div>}
                  </div>
                  <div className="rounded-lg border border-border bg-background/50 p-3 text-center">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">% Musculo</p>
                    <p className="mt-1 text-lg font-bold text-foreground">{latest.musclePercent}%</p>
                    {muscleDelta !== null && <div className="mt-0.5 flex items-center justify-center gap-0.5">{muscleDelta > 0 ? <TrendingUp className="size-3 text-success" /> : muscleDelta < 0 ? <TrendingDown className="size-3 text-primary" /> : <Minus className="size-3 text-muted-foreground" />}<span className={`text-[10px] font-medium ${muscleDelta > 0 ? "text-success" : muscleDelta < 0 ? "text-primary" : "text-muted-foreground"}`}>{muscleDelta > 0 ? "+" : ""}{muscleDelta}%</span></div>}
                  </div>
                </div>
              )}
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Historial</p>
              <div className="flex flex-col gap-2">
                {measurements.map((m) => (
                  <div key={m.id} className="flex items-center justify-between rounded-lg border border-border bg-background/50 p-3">
                    <span className="text-sm font-medium text-foreground">{m.date}</span>
                    <div className="flex gap-3 text-xs text-muted-foreground">
                      <span>{m.weightKg}kg</span>
                      <span>G:{m.fatPercent}%</span>
                      <span>M:{m.musclePercent}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Splits Modal */}
      <Dialog open={!!splitsModal} onOpenChange={() => setSplitsModal(null)}>
        <DialogContent className="bg-card text-card-foreground sm:max-w-md">
          <DialogHeader><DialogTitle>Parciales - {splitsModal?.date}</DialogTitle></DialogHeader>
          <div className="flex flex-col gap-1.5">
            {splitsModal?.running?.splits.map((sp, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-border bg-background/50 px-3 py-2 text-sm">
                <span className="text-muted-foreground">#{i + 1} ({sp.distanceKm}km)</span>
                <span className="font-medium text-foreground">{sp.time} - {sp.pace} min/km</span>
              </div>
            ))}
          </div>
          <DialogClose asChild><Button variant="outline" className="mt-2">Cerrar</Button></DialogClose>
        </DialogContent>
      </Dialog>
    </AppShell>
  )
}
