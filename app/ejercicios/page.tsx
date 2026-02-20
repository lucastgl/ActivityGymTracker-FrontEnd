"use client"

import { useState, useCallback } from "react"
import { AppShell } from "@/components/shell/app-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Skeleton } from "@/components/ui/skeleton"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { ChevronLeft, ChevronRight, StickyNote, Plus, Trash2, Search, X, ChevronDown, ExternalLink } from "lucide-react"
import { MOCK_SESSION, MOCK_ROUTINES, EXERCISE_DB, MUSCLES, EQUIPMENT_LIST, createEmptySession } from "@/lib/mock-data"
import type { DaySession, SessionExercise, ExerciseSet, SetDrop, RunningSplit } from "@/lib/types"

function uid() { return Math.random().toString(36).slice(2, 9) }

function computePace(distKm: number, dur: string): string {
  const p = dur.split(":").map(Number)
  const secs = (p[0] || 0) * 3600 + (p[1] || 0) * 60 + (p[2] || 0)
  if (!distKm || distKm <= 0 || secs <= 0) return "--:--"
  const paceS = secs / distKm
  return `${Math.floor(paceS / 60)}:${String(Math.floor(paceS % 60)).padStart(2, "0")}`
}

function generateSplits(distKm: number): RunningSplit[] {
  if (!distKm || distKm <= 0) return []
  const full = Math.floor(distKm)
  const remainder = +(distKm - full).toFixed(2)
  const splits: RunningSplit[] = []
  for (let i = 0; i < full; i++) splits.push({ index: i, distanceKm: 1, time: "", pace: "--:--" })
  if (remainder > 0) splits.push({ index: full, distanceKm: remainder, time: "", pace: "--:--" })
  return splits
}

// ── SetsEditor ───────────────────────────────────────────────────
function SetsEditor({ sets, onChange }: { sets: ExerciseSet[]; onChange: (s: ExerciseSet[]) => void }) {
  const update = (i: number, patch: Partial<ExerciseSet>) => { const n = [...sets]; n[i] = { ...n[i], ...patch }; onChange(n) }
  const addSet = (type: "simple" | "dropset") => onChange([...sets, { id: uid(), type, weightKg: null, reps: null, drops: type === "dropset" ? [{ weightKg: null, reps: null }] : [] }])
  const removeSet = (i: number) => onChange(sets.filter((_, j) => j !== i))
  const updateDrop = (si: number, di: number, patch: Partial<SetDrop>) => { const n = [...sets]; const d = [...n[si].drops]; d[di] = { ...d[di], ...patch }; n[si] = { ...n[si], drops: d }; onChange(n) }
  const addDrop = (si: number) => { const n = [...sets]; n[si] = { ...n[si], drops: [...n[si].drops, { weightKg: null, reps: null }] }; onChange(n) }
  const removeDrop = (si: number, di: number) => { const n = [...sets]; n[si] = { ...n[si], drops: n[si].drops.filter((_, j) => j !== di) }; onChange(n) }

  return (
    <div className="flex flex-col gap-3">
      {sets.map((s, i) => (
        <div key={s.id} className="rounded-lg border border-border bg-background/50 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Serie {i + 1} <Badge variant="outline" className="ml-1 text-[10px]">{s.type}</Badge></span>
            <button onClick={() => removeSet(i)} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 className="size-3.5" /></button>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1"><label className="text-[10px] text-muted-foreground">Peso (kg)</label><Input type="number" value={s.weightKg ?? ""} onChange={(e) => update(i, { weightKg: e.target.value ? +e.target.value : null })} className="mt-0.5 h-8 bg-muted/30 text-sm" /></div>
            <div className="flex-1"><label className="text-[10px] text-muted-foreground">Reps</label><Input type="number" value={s.reps ?? ""} onChange={(e) => update(i, { reps: e.target.value ? +e.target.value : null })} className="mt-0.5 h-8 bg-muted/30 text-sm" /></div>
          </div>
          {s.type === "dropset" && (
            <div className="mt-2 flex flex-col gap-2 border-l-2 border-primary/30 pl-3">
              {s.drops.map((d, di) => (
                <div key={di} className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">D{di + 1}</span>
                  <Input type="number" placeholder="kg" value={d.weightKg ?? ""} onChange={(e) => updateDrop(i, di, { weightKg: e.target.value ? +e.target.value : null })} className="h-7 w-20 bg-muted/30 text-xs" />
                  <Input type="number" placeholder="reps" value={d.reps ?? ""} onChange={(e) => updateDrop(i, di, { reps: e.target.value ? +e.target.value : null })} className="h-7 w-20 bg-muted/30 text-xs" />
                  <button onClick={() => removeDrop(i, di)} className="rounded p-0.5 text-muted-foreground hover:text-destructive"><X className="size-3" /></button>
                </div>
              ))}
              <button onClick={() => addDrop(i)} className="text-xs font-medium text-primary hover:underline">+ Drop</button>
            </div>
          )}
        </div>
      ))}
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={() => addSet("simple")} className="flex-1 text-xs">+ Serie simple</Button>
        <Button size="sm" variant="outline" onClick={() => addSet("dropset")} className="flex-1 text-xs">+ Dropset</Button>
      </div>
    </div>
  )
}

// ── Running Card ─────────────────────────────────────────────────
function RunningCard({ session, onChange }: { session: DaySession; onChange: (s: DaySession) => void }) {
  const r = session.running
  if (!r) return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="mb-4 text-base font-bold text-card-foreground">Running</h3>
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <p className="text-sm text-muted-foreground">No hay sesion de running para esta fecha.</p>
        <Button onClick={() => onChange({ ...session, running: { distanceKm: null, durationTotal: "", paceAvg: "--:--", splits: [], comment: "" } })} className="bg-primary text-primary-foreground hover:bg-primary-hover">+ Cargar sesion</Button>
      </div>
    </div>
  )

  const setR = (patch: Partial<typeof r>) => onChange({ ...session, running: { ...r, ...patch } })
  const pace = computePace(r.distanceKm || 0, r.durationTotal)

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <h3 className="mb-4 text-base font-bold text-card-foreground">Running</h3>
      <div className="flex gap-3">
        <div className="flex-1"><label className="text-xs text-muted-foreground">Distancia (km)</label><Input type="number" step="0.1" value={r.distanceKm ?? ""} onChange={(e) => setR({ distanceKm: e.target.value ? +e.target.value : null })} className="mt-1 h-9 bg-muted/30" /></div>
        <div className="flex-1"><label className="text-xs text-muted-foreground">Duracion (hh:mm:ss)</label><Input placeholder="00:42:30" value={r.durationTotal} onChange={(e) => setR({ durationTotal: e.target.value })} className="mt-1 h-9 bg-muted/30" /></div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Pace promedio: <span className="font-semibold text-foreground">{pace} min/km</span></p>

      {/* Splits */}
      <div className="mt-4 rounded-lg border border-border bg-background/50 p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-muted-foreground">Parciales</span>
          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setR({ splits: generateSplits(r.distanceKm || 0) })}>Generar parciales</Button>
        </div>
        {r.distanceKm && r.distanceKm > 0 && (
          <p className="mb-2 text-[10px] text-muted-foreground">
            {"Si cargás "}{r.distanceKm}{"km se crean "}{generateSplits(r.distanceKm).length}{" parciales."}
          </p>
        )}
        {r.splits.length > 0 ? (
          <div className="flex flex-col gap-1.5">
            {r.splits.map((sp, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <span className="w-5 text-muted-foreground">#{i + 1}</span>
                <span className="w-12 text-muted-foreground">{sp.distanceKm}km</span>
                <Input value={sp.time} onChange={(e) => { const n = [...r.splits]; n[i] = { ...n[i], time: e.target.value, pace: sp.distanceKm > 0 ? computePace(sp.distanceKm, "00:" + e.target.value) : "--:--" }; setR({ splits: n }) }} placeholder="mm:ss" className="h-7 w-20 bg-muted/30 text-xs" />
                <span className="text-muted-foreground">{sp.pace}</span>
              </div>
            ))}
          </div>
        ) : <p className="text-xs text-muted-foreground">Sin parciales generados.</p>}
      </div>

      <div className="mt-3"><label className="text-xs text-muted-foreground">Comentario</label><Input value={r.comment} onChange={(e) => setR({ comment: e.target.value })} placeholder="Opcional" className="mt-1 h-9 bg-muted/30" /></div>
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────
export default function EjerciciosDelDia() {
  const [session, setSession] = useState<DaySession>(MOCK_SESSION)
  const [dirty, setDirty] = useState(false)
  const [notesOpen, setNotesOpen] = useState(false)
  const [addExOpen, setAddExOpen] = useState(false)
  const [routineOpen, setRoutineOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterMuscle, setFilterMuscle] = useState("")
  const [filterEquip, setFilterEquip] = useState("")
  const [filterLat, setFilterLat] = useState("")
  const [newExSets, setNewExSets] = useState(4)
  const [newExType, setNewExType] = useState<"simple" | "dropset">("simple")
  const [newExDrops, setNewExDrops] = useState(3)
  const [selectedExId, setSelectedExId] = useState<string | null>(null)
  const [routineId, setRoutineId] = useState("")
  const [routineDayId, setRoutineDayId] = useState("")

  const mark = useCallback(<T,>(fn: (v: T) => void) => (v: T) => { fn(v); setDirty(true) }, [])

  const updateSession = mark(setSession)

  function updateExSets(exId: string, sets: ExerciseSet[]) {
    updateSession({ ...session, exercises: session.exercises.map((e) => e.id === exId ? { ...e, sets } : e) })
  }

  function removeExercise(exId: string) {
    updateSession({ ...session, exercises: session.exercises.filter((e) => e.id !== exId) })
  }

  function addExerciseToSession() {
    const ex = EXERCISE_DB.find((e) => e.id === selectedExId)
    if (!ex) return
    const sets: ExerciseSet[] = Array.from({ length: newExSets }, () => ({
      id: uid(), type: newExType, weightKg: null, reps: null, drops: newExType === "dropset" ? Array.from({ length: newExDrops }, () => ({ weightKg: null, reps: null })) : [],
    }))
    const newEx: SessionExercise = { id: uid(), exerciseId: ex.id, name: ex.name, categoryMuscle: ex.categoryMuscle, equipment: ex.equipment, laterality: ex.laterality, origin: "manual", sets }
    updateSession({ ...session, exercises: [...session.exercises, newEx] })
    setAddExOpen(false)
    setSelectedExId(null)
    setSearchTerm("")
  }

  function activateRoutine() {
    const routine = MOCK_ROUTINES.find((r) => r.id === routineId)
    const day = routine?.days.find((d) => d.id === routineDayId)
    if (!routine || !day) return
    const exs: SessionExercise[] = day.exercises.map((re) => ({
      id: uid(), exerciseId: re.exerciseId, name: re.name, categoryMuscle: re.categoryMuscle, equipment: re.equipment, laterality: re.laterality, origin: "rutina" as const,
      sets: Array.from({ length: re.plannedSets }, () => ({
        id: uid(), type: re.setType, weightKg: null, reps: null, drops: re.setType === "dropset" ? Array.from({ length: re.dropsPerSet }, () => ({ weightKg: null, reps: null })) : [],
      })),
    }))
    updateSession({ ...session, activeRoutineId: routineId, activeRoutineDayId: routineDayId, exercises: [...exs, ...session.exercises.filter((e) => e.origin === "manual")] })
    setRoutineOpen(false)
  }

  function navigateDate(delta: number) {
    const d = new Date(session.date)
    d.setDate(d.getDate() + delta)
    const newDate = d.toISOString().split("T")[0]
    setSession(createEmptySession(newDate))
    setDirty(false)
  }

  const filteredExercises = EXERCISE_DB.filter((e) => {
    if (!e.active) return false
    if (searchTerm && !e.name.toLowerCase().includes(searchTerm.toLowerCase())) return false
    if (filterMuscle && e.categoryMuscle !== filterMuscle) return false
    if (filterEquip && e.equipment !== filterEquip) return false
    if (filterLat && e.laterality !== filterLat) return false
    return true
  })

  const activeRoutine = MOCK_ROUTINES.find((r) => r.id === session.activeRoutineId)
  const activeDay = activeRoutine?.days.find((d) => d.id === session.activeRoutineDayId)

  // ── Header content ──
  const header = (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-foreground">Ejercicios del dia</h1>
        <div className="flex items-center gap-2">
          <Badge variant={session.status === "completado" ? "default" : "secondary"} className={session.status === "completado" ? "bg-success text-accent-foreground" : ""}>{session.status === "completado" ? "Completado" : "Borrador"}</Badge>
          <button onClick={() => setNotesOpen(true)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"><StickyNote className="size-4" /></button>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => navigateDate(-1)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"><ChevronLeft className="size-4" /></button>
          <Input type="date" value={session.date} onChange={(e) => { setSession(createEmptySession(e.target.value)); setDirty(false) }} className="h-8 w-auto bg-muted/30 text-sm" />
          <button onClick={() => navigateDate(1)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"><ChevronRight className="size-4" /></button>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="injury" className="text-xs text-muted-foreground">Modo lesion</Label>
          <Switch id="injury" checked={session.injuryMode} onCheckedChange={(v) => updateSession({ ...session, injuryMode: v })} />
        </div>
      </div>
    </div>
  )

  // ── Sticky action bar ──
  const actionBar = dirty ? (
    <div className="flex items-center gap-3">
      <Button className="flex-1 bg-primary text-primary-foreground hover:bg-primary-hover" onClick={() => setDirty(false)}>Guardar</Button>
      <Button variant="outline" className="flex-1" onClick={() => { updateSession({ ...session, status: session.status === "completado" ? "borrador" : "completado" }); setDirty(false) }}>
        {session.status === "completado" ? "Volver a draft" : "Completar"}
      </Button>
    </div>
  ) : undefined

  return (
    <AppShell headerContent={header} stickyActionBar={actionBar}>
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        {/* Musculacion Card */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-bold text-card-foreground">Musculacion</h3>
            <Button size="sm" variant="outline" className="text-xs" onClick={() => setRoutineOpen(true)}>Activar rutina</Button>
          </div>
          {activeRoutine && activeDay && (
            <div className="mb-3">
              <Badge className="bg-primary/10 text-primary">Rutina activa: {activeRoutine.name} — {activeDay.dayKey}</Badge>
              <p className="mt-1 text-[10px] text-muted-foreground">Se copio la plantilla; cambios aca no afectan la rutina.</p>
            </div>
          )}
          {session.exercises.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <p className="text-sm text-muted-foreground">No hay ejercicios cargados.</p>
              <Button onClick={() => setRoutineOpen(true)} className="bg-primary text-primary-foreground hover:bg-primary-hover">Activar rutina</Button>
            </div>
          ) : (
            <Accordion type="multiple" className="flex flex-col gap-2">
              {session.exercises.map((ex) => (
                <AccordionItem key={ex.id} value={ex.id} className="rounded-lg border border-border bg-background/50 px-3">
                  <AccordionTrigger className="py-3 hover:no-underline">
                    <div className="flex flex-1 flex-col items-start gap-1 text-left">
                      <span className="text-sm font-semibold text-foreground">{ex.name}</span>
                      <div className="flex flex-wrap gap-1">
                        <Badge variant="outline" className="text-[10px]">{ex.categoryMuscle}</Badge>
                        <Badge variant="outline" className="text-[10px]">{ex.equipment}</Badge>
                        <Badge variant="outline" className="text-[10px]">{ex.laterality}</Badge>
                        <Badge variant={ex.origin === "rutina" ? "default" : "secondary"} className="text-[10px]">{ex.origin === "rutina" ? "De rutina" : "Manual"}</Badge>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-3">
                    <SetsEditor sets={ex.sets} onChange={(s) => updateExSets(ex.id, s)} />
                    <div className="mt-2 flex items-center gap-3">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button className="flex items-center gap-1 text-xs text-destructive-foreground hover:underline"><Trash2 className="size-3" />Eliminar ejercicio</button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-card text-card-foreground">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Eliminar ejercicio</AlertDialogTitle>
                            <AlertDialogDescription className="text-muted-foreground">
                              {'Se eliminara "'}{ex.name}{'" de la sesion de hoy, incluyendo todas sus series. Esta accion no se puede deshacer.'}
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="border-border text-foreground hover:bg-muted">Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => removeExercise(ex.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/80">Eliminar</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                      {(() => {
                        const dbEx = EXERCISE_DB.find((e) => e.id === ex.exerciseId)
                        return dbEx?.youtubeUrl ? (
                          <a href={dbEx.youtubeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline">
                            <ExternalLink className="size-3" />Video
                          </a>
                        ) : null
                      })()}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
          <Button variant="outline" className="mt-3 w-full" onClick={() => setAddExOpen(true)}><Plus className="mr-1 size-4" />Agregar ejercicio</Button>
        </div>

        {/* Running Card */}
        <RunningCard session={session} onChange={updateSession} />
      </div>

      {/* ── Notes Modal ── */}
      <Dialog open={notesOpen} onOpenChange={setNotesOpen}>
        <DialogContent className="bg-card text-card-foreground sm:max-w-md">
          <DialogHeader><DialogTitle>Notas del dia</DialogTitle></DialogHeader>
          <Textarea value={session.notes} onChange={(e) => updateSession({ ...session, notes: e.target.value })} placeholder="Escribe notas..." rows={6} className="bg-muted/30" />
          <DialogFooter><DialogClose asChild><Button className="bg-primary text-primary-foreground hover:bg-primary-hover">Guardar</Button></DialogClose></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Add Exercise Modal ── */}
      <Dialog open={addExOpen} onOpenChange={setAddExOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto bg-card text-card-foreground sm:max-w-lg">
          <DialogHeader><DialogTitle>Agregar ejercicio</DialogTitle></DialogHeader>
          <div className="relative"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" /><Input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Buscar..." className="h-9 bg-muted/30 pl-9" /></div>
          <div className="flex flex-wrap gap-2">
            <Select value={filterMuscle} onValueChange={setFilterMuscle}><SelectTrigger className="h-8 w-auto min-w-[100px] bg-muted/30 text-xs"><SelectValue placeholder="Musculo" /></SelectTrigger><SelectContent>{MUSCLES.map((m) => <SelectItem key={m} value={m} className="text-xs">{m}</SelectItem>)}</SelectContent></Select>
            <Select value={filterEquip} onValueChange={setFilterEquip}><SelectTrigger className="h-8 w-auto min-w-[100px] bg-muted/30 text-xs"><SelectValue placeholder="Equipo" /></SelectTrigger><SelectContent>{EQUIPMENT_LIST.map((e) => <SelectItem key={e} value={e} className="text-xs">{e}</SelectItem>)}</SelectContent></Select>
            <Select value={filterLat} onValueChange={setFilterLat}><SelectTrigger className="h-8 w-auto min-w-[100px] bg-muted/30 text-xs"><SelectValue placeholder="Lateralidad" /></SelectTrigger><SelectContent><SelectItem value="bilateral" className="text-xs">Bilateral</SelectItem><SelectItem value="unilateral" className="text-xs">Unilateral</SelectItem></SelectContent></Select>
            {(filterMuscle || filterEquip || filterLat) && <button onClick={() => { setFilterMuscle(""); setFilterEquip(""); setFilterLat("") }} className="text-xs text-primary hover:underline">Limpiar</button>}
          </div>
          <div className="flex max-h-48 flex-col gap-1 overflow-y-auto">
            {filteredExercises.map((ex) => (
              <button key={ex.id} onClick={() => setSelectedExId(ex.id)} className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${selectedExId === ex.id ? "bg-primary/10 text-primary" : "hover:bg-muted/50"}`}>
                <span>{ex.name}</span>
                <div className="flex gap-1"><Badge variant="outline" className="text-[10px]">{ex.categoryMuscle}</Badge><Badge variant="outline" className="text-[10px]">{ex.equipment}</Badge></div>
              </button>
            ))}
            {filteredExercises.length === 0 && <p className="py-4 text-center text-sm text-muted-foreground">Sin resultados.</p>}
          </div>
          {selectedExId && (
            <div className="rounded-lg border border-border bg-background/50 p-3">
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Configurar para hoy</p>
              <div className="flex gap-2">
                <div className="flex-1"><label className="text-[10px] text-muted-foreground">Series</label><Input type="number" value={newExSets} onChange={(e) => setNewExSets(+e.target.value)} min={1} className="mt-0.5 h-8 bg-muted/30 text-sm" /></div>
                <div className="flex-1"><label className="text-[10px] text-muted-foreground">Tipo</label><Select value={newExType} onValueChange={(v) => setNewExType(v as "simple" | "dropset")}><SelectTrigger className="mt-0.5 h-8 bg-muted/30 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="simple" className="text-xs">Simple</SelectItem><SelectItem value="dropset" className="text-xs">Dropset</SelectItem></SelectContent></Select></div>
                {newExType === "dropset" && <div className="flex-1"><label className="text-[10px] text-muted-foreground">Drops</label><Input type="number" value={newExDrops} onChange={(e) => setNewExDrops(+e.target.value)} min={1} className="mt-0.5 h-8 bg-muted/30 text-sm" /></div>}
              </div>
            </div>
          )}
          <DialogFooter><Button disabled={!selectedExId} onClick={addExerciseToSession} className="bg-primary text-primary-foreground hover:bg-primary-hover">Agregar</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Activate Routine Modal ── */}
      <Dialog open={routineOpen} onOpenChange={setRoutineOpen}>
        <DialogContent className="bg-card text-card-foreground sm:max-w-md">
          <DialogHeader><DialogTitle>Activar rutina</DialogTitle></DialogHeader>
          <Select value={routineId} onValueChange={(v) => { setRoutineId(v); setRoutineDayId("") }}><SelectTrigger className="bg-muted/30"><SelectValue placeholder="Seleccionar rutina" /></SelectTrigger><SelectContent>{MOCK_ROUTINES.filter((r) => r.active).map((r) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}</SelectContent></Select>
          {routineId && (
            <Select value={routineDayId} onValueChange={setRoutineDayId}><SelectTrigger className="bg-muted/30"><SelectValue placeholder="Seleccionar dia" /></SelectTrigger><SelectContent>{MOCK_ROUTINES.find((r) => r.id === routineId)?.days.map((d) => <SelectItem key={d.id} value={d.id}>{d.dayKey}</SelectItem>)}</SelectContent></Select>
          )}
          <p className="text-[10px] text-muted-foreground">Copia la rutina al dia; podes modificar la sesion sin afectar la rutina.</p>
          <DialogFooter><Button disabled={!routineDayId} onClick={activateRoutine} className="bg-primary text-primary-foreground hover:bg-primary-hover">Activar y cargar ejercicios</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  )
}
