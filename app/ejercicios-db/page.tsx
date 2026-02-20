"use client"

import { useState } from "react"
import { AppShell } from "@/components/shell/app-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Textarea } from "@/components/ui/textarea"
import { Search, Plus, Pencil, Archive, RotateCcw, ChevronUp, ChevronDown, Trash2, X } from "lucide-react"
import { EXERCISE_DB, MUSCLES, EQUIPMENT_LIST, MOCK_ROUTINES } from "@/lib/mock-data"
import type { ExerciseDBItem, Routine, RoutineDay, RoutineDayExercise } from "@/lib/types"

function uid() { return Math.random().toString(36).slice(2, 9) }

// ── Tab 1: Exercise Database ─────────────────────────────────────
function ExerciseDBTab() {
  const [exercises, setExercises] = useState<ExerciseDBItem[]>(EXERCISE_DB)
  const [search, setSearch] = useState("")
  const [muscle, setMuscle] = useState("")
  const [equip, setEquip] = useState("")
  const [lat, setLat] = useState("")
  const [showInactive, setShowInactive] = useState(false)
  const [newOpen, setNewOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ name: "", categoryMuscle: "", equipment: "", laterality: "bilateral" as "bilateral" | "unilateral", youtubeUrl: "" })

  const filtered = exercises.filter((e) => {
    if (!showInactive && !e.active) return false
    if (showInactive && e.active) return false
    if (search && !e.name.toLowerCase().includes(search.toLowerCase())) return false
    if (muscle && e.categoryMuscle !== muscle) return false
    if (equip && e.equipment !== equip) return false
    if (lat && e.laterality !== lat) return false
    return true
  })

  function saveNew() {
    if (!form.name || !form.categoryMuscle || !form.equipment) return
    setExercises([...exercises, { id: uid(), name: form.name, categoryMuscle: form.categoryMuscle, equipment: form.equipment, laterality: form.laterality, active: true, youtubeUrl: form.youtubeUrl || undefined }])
    setNewOpen(false)
    setForm({ name: "", categoryMuscle: "", equipment: "", laterality: "bilateral", youtubeUrl: "" })
  }

  function saveEdit() {
    if (!editId) return
    setExercises(exercises.map((e) => e.id === editId ? { ...e, ...form, youtubeUrl: form.youtubeUrl || undefined } : e))
    setEditOpen(false)
  }

  function openEdit(ex: ExerciseDBItem) {
    setEditId(ex.id)
    setForm({ name: ex.name, categoryMuscle: ex.categoryMuscle, equipment: ex.equipment, laterality: ex.laterality, youtubeUrl: ex.youtubeUrl || "" })
    setEditOpen(true)
  }

  function toggleActive(id: string) {
    setExercises(exercises.map((e) => e.id === id ? { ...e, active: !e.active } : e))
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Filters */}
      <div className="flex flex-col gap-2">
        <div className="relative"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar ejercicio..." className="h-9 bg-muted/30 pl-9" /></div>
        <Accordion type="single" collapsible>
          <AccordionItem value="filters" className="border-none">
            <AccordionTrigger className="py-2 text-xs text-muted-foreground hover:no-underline">Filtros</AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-wrap gap-2">
                <Select value={muscle} onValueChange={setMuscle}><SelectTrigger className="h-8 w-auto min-w-[100px] bg-muted/30 text-xs"><SelectValue placeholder="Musculo" /></SelectTrigger><SelectContent>{MUSCLES.map((m) => <SelectItem key={m} value={m} className="text-xs">{m}</SelectItem>)}</SelectContent></Select>
                <Select value={equip} onValueChange={setEquip}><SelectTrigger className="h-8 w-auto min-w-[100px] bg-muted/30 text-xs"><SelectValue placeholder="Equipo" /></SelectTrigger><SelectContent>{EQUIPMENT_LIST.map((e) => <SelectItem key={e} value={e} className="text-xs">{e}</SelectItem>)}</SelectContent></Select>
                <Select value={lat} onValueChange={setLat}><SelectTrigger className="h-8 w-auto min-w-[100px] bg-muted/30 text-xs"><SelectValue placeholder="Lateralidad" /></SelectTrigger><SelectContent><SelectItem value="bilateral" className="text-xs">Bilateral</SelectItem><SelectItem value="unilateral" className="text-xs">Unilateral</SelectItem></SelectContent></Select>
                <button onClick={() => setShowInactive(!showInactive)} className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${showInactive ? "bg-primary/10 text-primary" : "bg-muted/30 text-muted-foreground"}`}>{showInactive ? "Inactivos" : "Activos"}</button>
                {(muscle || equip || lat) && <button onClick={() => { setMuscle(""); setEquip(""); setLat("") }} className="text-xs text-primary hover:underline">Limpiar</button>}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {/* List */}
      <div className="flex flex-col gap-2">
        {filtered.map((ex) => (
          <div key={ex.id} className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
            <div className="flex flex-col gap-1">
              <span className={`text-sm font-semibold ${ex.active ? "text-card-foreground" : "text-muted-foreground line-through"}`}>{ex.name}</span>
              <div className="flex flex-wrap gap-1">
                <Badge variant="outline" className="text-[10px]">{ex.categoryMuscle}</Badge>
                <Badge variant="outline" className="text-[10px]">{ex.equipment}</Badge>
                <Badge variant="outline" className="text-[10px]">{ex.laterality}</Badge>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => openEdit(ex)} className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"><Pencil className="size-3.5" /></button>
              <button onClick={() => toggleActive(ex.id)} className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">{ex.active ? <Archive className="size-3.5" /> : <RotateCcw className="size-3.5" />}</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">Sin ejercicios encontrados.</p>}
      </div>

      <Button onClick={() => { setForm({ name: "", categoryMuscle: "", equipment: "", laterality: "bilateral", youtubeUrl: "" }); setNewOpen(true) }} className="bg-primary text-primary-foreground hover:bg-primary-hover"><Plus className="mr-1 size-4" />Nuevo ejercicio</Button>

      {/* New / Edit Dialog */}
      {[{ open: newOpen, setOpen: setNewOpen, title: "Nuevo ejercicio", action: saveNew }, { open: editOpen, setOpen: setEditOpen, title: "Editar ejercicio", action: saveEdit }].map(({ open, setOpen, title, action }) => (
        <Dialog key={title} open={open} onOpenChange={setOpen}>
          <DialogContent className="bg-card text-card-foreground sm:max-w-md">
            <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
            <div className="flex flex-col gap-3">
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nombre del ejercicio" className="bg-muted/30" />
              <Select value={form.categoryMuscle} onValueChange={(v) => setForm({ ...form, categoryMuscle: v })}><SelectTrigger className="bg-muted/30"><SelectValue placeholder="Musculo" /></SelectTrigger><SelectContent>{MUSCLES.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent></Select>
              <Select value={form.equipment} onValueChange={(v) => setForm({ ...form, equipment: v })}><SelectTrigger className="bg-muted/30"><SelectValue placeholder="Equipo" /></SelectTrigger><SelectContent>{EQUIPMENT_LIST.map((e) => <SelectItem key={e} value={e}>{e}</SelectItem>)}</SelectContent></Select>
              <Select value={form.laterality} onValueChange={(v) => setForm({ ...form, laterality: v as "bilateral" | "unilateral" })}><SelectTrigger className="bg-muted/30"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="bilateral">Bilateral</SelectItem><SelectItem value="unilateral">Unilateral</SelectItem></SelectContent></Select>
              <div>
                <label className="text-xs text-muted-foreground">Video YouTube (opcional)</label>
                <Input value={form.youtubeUrl} onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })} placeholder="https://www.youtube.com/watch?v=..." className="mt-0.5 bg-muted/30" />
              </div>
            </div>
            <DialogFooter><Button onClick={action} disabled={!form.name || !form.categoryMuscle || !form.equipment} className="bg-primary text-primary-foreground hover:bg-primary-hover">Guardar</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      ))}
    </div>
  )
}

// ── Tab 2: Routines ──────────────────────────────────────────────
function RoutinesTab() {
  const [routines, setRoutines] = useState<Routine[]>(MOCK_ROUTINES)
  const [selected, setSelected] = useState<string | null>(null)
  const [addExOpen, setAddExOpen] = useState(false)
  const [addExDayId, setAddExDayId] = useState<string | null>(null)
  const [searchEx, setSearchEx] = useState("")
  const [selectedExId, setSelectedExId] = useState<string | null>(null)
  const [exSets, setExSets] = useState(4)
  const [exType, setExType] = useState<"simple" | "dropset">("simple")
  const [exDrops, setExDrops] = useState(3)

  const routine = routines.find((r) => r.id === selected)

  function updateRoutine(id: string, patch: Partial<Routine>) { setRoutines(routines.map((r) => r.id === id ? { ...r, ...patch } : r)) }
  function updateDay(rId: string, dId: string, patch: Partial<RoutineDay>) { const r = routines.find((r) => r.id === rId); if (!r) return; updateRoutine(rId, { days: r.days.map((d) => d.id === dId ? { ...d, ...patch } : d) }) }

  function moveExercise(rId: string, dId: string, exIdx: number, dir: -1 | 1) {
    const r = routines.find((r) => r.id === rId); if (!r) return
    const day = r.days.find((d) => d.id === dId); if (!day) return
    const newIdx = exIdx + dir; if (newIdx < 0 || newIdx >= day.exercises.length) return
    const exs = [...day.exercises]; [exs[exIdx], exs[newIdx]] = [exs[newIdx], exs[exIdx]]
    exs.forEach((e, i) => e.order = i)
    updateDay(rId, dId, { exercises: exs })
  }

  function removeExFromDay(rId: string, dId: string, exId: string) {
    const r = routines.find((r) => r.id === rId); if (!r) return
    const day = r.days.find((d) => d.id === dId); if (!day) return
    updateDay(rId, dId, { exercises: day.exercises.filter((e) => e.id !== exId) })
  }

  function updateExInDay(rId: string, dId: string, exId: string, patch: Partial<RoutineDayExercise>) {
    const r = routines.find((r) => r.id === rId); if (!r) return
    const day = r.days.find((d) => d.id === dId); if (!day) return
    updateDay(rId, dId, { exercises: day.exercises.map((e) => e.id === exId ? { ...e, ...patch } : e) })
  }

  function addDay(rId: string) {
    const r = routines.find((r) => r.id === rId); if (!r) return
    updateRoutine(rId, { days: [...r.days, { id: uid(), dayKey: `Dia ${r.days.length + 1}`, exercises: [] }] })
  }

  function addExToDay() {
    if (!addExDayId || !selectedExId || !selected) return
    const ex = EXERCISE_DB.find((e) => e.id === selectedExId); if (!ex) return
    const r = routines.find((r) => r.id === selected); if (!r) return
    const day = r.days.find((d) => d.id === addExDayId); if (!day) return
    const newEx: RoutineDayExercise = { id: uid(), exerciseId: ex.id, name: ex.name, categoryMuscle: ex.categoryMuscle, equipment: ex.equipment, laterality: ex.laterality, plannedSets: exSets, setType: exType, dropsPerSet: exDrops, order: day.exercises.length }
    updateDay(selected, addExDayId, { exercises: [...day.exercises, newEx] })
    setAddExOpen(false); setSelectedExId(null); setSearchEx("")
  }

  function newRoutine() {
    const r: Routine = { id: uid(), name: "Nueva rutina", active: true, notes: "", days: [{ id: uid(), dayKey: "Dia 1", exercises: [] }] }
    setRoutines([...routines, r]); setSelected(r.id)
  }

  function duplicateRoutine(rId: string) {
    const r = routines.find((r) => r.id === rId); if (!r) return
    const dup: Routine = { ...r, id: uid(), name: r.name + " (copia)", days: r.days.map((d) => ({ ...d, id: uid(), exercises: d.exercises.map((e) => ({ ...e, id: uid() })) })) }
    setRoutines([...routines, dup]); setSelected(dup.id)
  }

  if (!selected) return (
    <div className="flex flex-col gap-3">
      {routines.map((r) => (
        <button key={r.id} onClick={() => setSelected(r.id)} className="flex items-center justify-between rounded-lg border border-border bg-card p-4 text-left transition-colors hover:bg-muted/30">
          <div><p className="text-sm font-semibold text-card-foreground">{r.name}</p><p className="text-xs text-muted-foreground">{r.days.length} dias</p></div>
          <Badge variant={r.active ? "default" : "secondary"} className={r.active ? "bg-success/20 text-success" : ""}>{r.active ? "Activa" : "Inactiva"}</Badge>
        </button>
      ))}
      <Button onClick={newRoutine} className="bg-primary text-primary-foreground hover:bg-primary-hover"><Plus className="mr-1 size-4" />Nueva rutina</Button>
      <p className="text-[10px] text-muted-foreground">La rutina es una plantilla; la carga real se hace en Ejercicios del dia.</p>
    </div>
  )

  return (
    <div className="flex flex-col gap-4">
      <button onClick={() => setSelected(null)} className="text-xs text-primary hover:underline">{"< Volver a rutinas"}</button>
      <Input value={routine?.name ?? ""} onChange={(e) => updateRoutine(selected, { name: e.target.value })} className="bg-muted/30 text-base font-bold" />
      <Textarea value={routine?.notes ?? ""} onChange={(e) => updateRoutine(selected, { notes: e.target.value })} placeholder="Notas de la rutina..." rows={2} className="bg-muted/30 text-sm" />
      <div className="flex gap-2">
        <Button size="sm" variant="outline" className="text-xs" onClick={() => {}}>Guardar</Button>
        <Button size="sm" variant="outline" className="text-xs" onClick={() => duplicateRoutine(selected)}>Duplicar</Button>
        <Button size="sm" variant="outline" className="text-xs" onClick={() => updateRoutine(selected, { active: !routine?.active })}>{routine?.active ? "Desactivar" : "Activar"}</Button>
      </div>

      {/* Days */}
      <Accordion type="multiple" defaultValue={routine?.days.map((d) => d.id)} className="flex flex-col gap-2">
        {routine?.days.map((day) => (
          <AccordionItem key={day.id} value={day.id} className="rounded-lg border border-border bg-card px-3">
            <AccordionTrigger className="py-3 hover:no-underline">
              <Input value={day.dayKey} onClick={(e) => e.stopPropagation()} onChange={(e) => updateDay(selected, day.id, { dayKey: e.target.value })} className="h-7 w-40 bg-transparent text-sm font-semibold" />
            </AccordionTrigger>
            <AccordionContent className="pb-3">
              {day.exercises.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">Sin ejercicios en este dia.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {day.exercises.sort((a, b) => a.order - b.order).map((ex, idx) => (
                    <div key={ex.id} className="flex items-center gap-2 rounded-lg border border-border bg-background/50 p-2.5">
                      <div className="flex flex-col gap-0.5">
                        <button disabled={idx === 0} onClick={() => moveExercise(selected, day.id, idx, -1)} className="rounded p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30"><ChevronUp className="size-3" /></button>
                        <button disabled={idx === day.exercises.length - 1} onClick={() => moveExercise(selected, day.id, idx, 1)} className="rounded p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30"><ChevronDown className="size-3" /></button>
                      </div>
                      <div className="flex flex-1 flex-col gap-1">
                        <span className="text-sm font-medium text-foreground">{ex.name}</span>
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-[10px]">{ex.categoryMuscle}</Badge>
                          <Badge variant="outline" className="text-[10px]">{ex.equipment}</Badge>
                          <Badge variant="outline" className="text-[10px]">{ex.laterality}</Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex flex-col items-end gap-0.5">
                          <div className="flex items-center gap-1"><span className="text-[10px] text-muted-foreground">Series:</span><Input type="number" value={ex.plannedSets} onChange={(e) => updateExInDay(selected, day.id, ex.id, { plannedSets: +e.target.value })} className="h-6 w-12 bg-muted/30 text-center text-xs" /></div>
                          <Select value={ex.setType} onValueChange={(v) => updateExInDay(selected, day.id, ex.id, { setType: v as "simple" | "dropset" })}><SelectTrigger className="h-6 w-20 bg-muted/30 text-[10px]"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="simple" className="text-xs">Simple</SelectItem><SelectItem value="dropset" className="text-xs">Dropset</SelectItem></SelectContent></Select>
                          {ex.setType === "dropset" && <div className="flex items-center gap-1"><span className="text-[10px] text-muted-foreground">Drops:</span><Input type="number" value={ex.dropsPerSet} onChange={(e) => updateExInDay(selected, day.id, ex.id, { dropsPerSet: +e.target.value })} className="h-6 w-12 bg-muted/30 text-center text-xs" /></div>}
                        </div>
                        <button onClick={() => removeExFromDay(selected, day.id, ex.id)} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 className="size-3.5" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <Button variant="outline" size="sm" className="mt-2 w-full text-xs" onClick={() => { setAddExDayId(day.id); setAddExOpen(true) }}><Plus className="mr-1 size-3" />Agregar ejercicio</Button>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <Button variant="outline" onClick={() => addDay(selected)}><Plus className="mr-1 size-4" />Agregar dia</Button>

      {/* Add Exercise to Day Modal */}
      <Dialog open={addExOpen} onOpenChange={setAddExOpen}>
        <DialogContent className="max-h-[80vh] overflow-y-auto bg-card text-card-foreground sm:max-w-md">
          <DialogHeader><DialogTitle>Agregar ejercicio</DialogTitle></DialogHeader>
          <div className="relative"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" /><Input value={searchEx} onChange={(e) => setSearchEx(e.target.value)} placeholder="Buscar..." className="h-9 bg-muted/30 pl-9" /></div>
          <div className="flex max-h-40 flex-col gap-1 overflow-y-auto">
            {EXERCISE_DB.filter((e) => e.active && (!searchEx || e.name.toLowerCase().includes(searchEx.toLowerCase()))).map((ex) => (
              <button key={ex.id} onClick={() => setSelectedExId(ex.id)} className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${selectedExId === ex.id ? "bg-primary/10 text-primary" : "hover:bg-muted/50"}`}>
                <span>{ex.name}</span>
                <Badge variant="outline" className="text-[10px]">{ex.categoryMuscle}</Badge>
              </button>
            ))}
          </div>
          {selectedExId && (
            <div className="flex gap-2 rounded-lg border border-border bg-background/50 p-3">
              <div className="flex-1"><label className="text-[10px] text-muted-foreground">Series</label><Input type="number" value={exSets} onChange={(e) => setExSets(+e.target.value)} min={1} className="mt-0.5 h-8 bg-muted/30 text-sm" /></div>
              <div className="flex-1"><label className="text-[10px] text-muted-foreground">Tipo</label><Select value={exType} onValueChange={(v) => setExType(v as "simple" | "dropset")}><SelectTrigger className="mt-0.5 h-8 bg-muted/30 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="simple" className="text-xs">Simple</SelectItem><SelectItem value="dropset" className="text-xs">Dropset</SelectItem></SelectContent></Select></div>
              {exType === "dropset" && <div className="flex-1"><label className="text-[10px] text-muted-foreground">Drops</label><Input type="number" value={exDrops} onChange={(e) => setExDrops(+e.target.value)} min={1} className="mt-0.5 h-8 bg-muted/30 text-sm" /></div>}
            </div>
          )}
          <DialogFooter><Button disabled={!selectedExId} onClick={addExToDay} className="bg-primary text-primary-foreground hover:bg-primary-hover">Agregar</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────
export default function EjerciciosDBPage() {
  const header = <h1 className="text-lg font-bold text-foreground">Ejercicios</h1>

  return (
    <AppShell headerContent={header}>
      <div className="mx-auto max-w-2xl">
        <Tabs defaultValue="db">
          <TabsList className="mb-4 w-full bg-muted/30">
            <TabsTrigger value="db" className="flex-1 text-xs data-[state=active]:bg-card data-[state=active]:text-foreground">Base de ejercicios</TabsTrigger>
            <TabsTrigger value="routines" className="flex-1 text-xs data-[state=active]:bg-card data-[state=active]:text-foreground">Rutinas</TabsTrigger>
          </TabsList>
          <TabsContent value="db"><ExerciseDBTab /></TabsContent>
          <TabsContent value="routines"><RoutinesTab /></TabsContent>
        </Tabs>
      </div>
    </AppShell>
  )
}
