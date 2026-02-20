"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger, DialogClose } from "@/components/ui/dialog"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { CalendarGrid } from "@/components/ui-kit/calendar-grid"
import { DaySummaryModal } from "@/components/ui-kit/day-summary-modal"
import { MOCK_HISTORY } from "@/lib/mock-data"
import type { HistoricalDaySession } from "@/lib/types"
import { Flame, Dumbbell, FileText, BarChart3, CalendarDays, Settings, Search, Eye, EyeOff, AlertCircle, CheckCircle2, AlertTriangle, Info, Trash2, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react"

const SECTIONS = [
  { id: "palette", label: "Paleta" },
  { id: "typography", label: "Tipografia" },
  { id: "buttons", label: "Botones" },
  { id: "inputs", label: "Inputs" },
  { id: "controls", label: "Controles" },
  { id: "cards", label: "Cards" },
  { id: "tabs", label: "Tabs & Nav" },
  { id: "badges", label: "Badges" },
  { id: "alerts", label: "Alerts" },
  { id: "dialogs", label: "Dialogs" },
  { id: "list", label: "Listas" },
  { id: "calendar", label: "Calendar" },
  { id: "daysummary", label: "Day Summary" },
  { id: "shell", label: "App Shell" },
]

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20">
      <div className="mb-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">{title}</h2>
        <div className="h-px flex-1 bg-border" />
      </div>
      {children}
    </section>
  )
}

function ColorSwatch({ name, color, textClass }: { name: string; color: string; textClass?: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className={`size-12 rounded-lg border border-border ${color}`} />
      <span className={`text-[10px] font-medium ${textClass || "text-muted-foreground"}`}>{name}</span>
    </div>
  )
}

export default function UIKitPage() {
  const [showPw, setShowPw] = useState(false)
  const [slider, setSlider] = useState([60])
  const [progress] = useState(72)
  const [selectedChips, setSelectedChips] = useState<string[]>(["pecho"])
  const [calSelectedDate, setCalSelectedDate] = useState<string | null>(null)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [summarySession, setSummarySession] = useState<HistoricalDaySession | null>(null)

  function handleCalendarSelect(date: string) {
    setCalSelectedDate(date)
    const session = MOCK_HISTORY.find((s) => s.date === date) || null
    setSummarySession(session)
    if (session) setSummaryOpen(true)
  }

  function toggleChip(c: string) {
    setSelectedChips((p) => p.includes(c) ? p.filter((x) => x !== c) : [...p, c])
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
              <Flame className="size-4 text-primary-foreground" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-sm font-bold tracking-tight text-foreground">Limit Breaker</span>
              <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">UI Kit</span>
            </div>
          </div>
          <Link href="/ejercicios" className="text-xs font-medium text-primary hover:underline">Ir a la app</Link>
        </div>
      </header>

      {/* Quick nav */}
      <div className="sticky top-[53px] z-40 overflow-x-auto border-b border-border bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl gap-1 px-4 py-2 sm:px-6">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="shrink-0 rounded-md px-2.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">{s.label}</a>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="mx-auto flex max-w-5xl flex-col gap-16 px-4 py-12 sm:px-6">

        {/* ── Palette ── */}
        <Section id="palette" title="Paleta de colores">
          <div className="grid grid-cols-4 gap-4 sm:grid-cols-6 md:grid-cols-8">
            <ColorSwatch name="Primary" color="bg-primary" />
            <ColorSwatch name="Hover" color="bg-primary-hover" />
            <ColorSwatch name="Pressed" color="bg-primary-pressed" />
            <ColorSwatch name="Deep" color="bg-primary-deep" />
            <ColorSwatch name="Background" color="bg-background" />
            <ColorSwatch name="Card" color="bg-card" />
            <ColorSwatch name="Surface" color="bg-surface" />
            <ColorSwatch name="Muted" color="bg-muted" />
            <ColorSwatch name="Gold" color="bg-gold" />
            <ColorSwatch name="Success" color="bg-success" />
            <ColorSwatch name="Warning" color="bg-warning" />
            <ColorSwatch name="Destructive" color="bg-destructive" />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <div className="rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background">Foreground</div>
            <div className="rounded-lg bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">Muted foreground</div>
            <div className="rounded-lg border border-border bg-transparent px-3 py-1.5 text-xs font-medium text-foreground">Border</div>
          </div>
        </Section>

        {/* ── Typography ── */}
        <Section id="typography" title="Tipografia">
          <div className="flex flex-col gap-4">
            <div><h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Heading 1 — Limit Breaker</h1><span className="text-[10px] text-muted-foreground">text-3xl / font-bold / tracking-tight</span></div>
            <div><h2 className="text-2xl font-bold text-foreground">Heading 2 — Session Title</h2><span className="text-[10px] text-muted-foreground">text-2xl / font-bold</span></div>
            <div><h3 className="text-base font-bold text-foreground">Heading 3 — Card Header</h3><span className="text-[10px] text-muted-foreground">text-base / font-bold</span></div>
            <div><p className="text-sm leading-relaxed text-foreground">Body text — Regular paragraph content with a leading-relaxed line height for comfortable reading. Used for descriptions and form labels.</p><span className="text-[10px] text-muted-foreground">text-sm / leading-relaxed</span></div>
            <div><p className="text-xs text-muted-foreground">Caption — Helper text, timestamps, and secondary information.</p><span className="text-[10px] text-muted-foreground">text-xs / text-muted-foreground</span></div>
            <div><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">Overline / Label — Section headers</p><span className="text-[10px] text-muted-foreground">text-[10px] / uppercase / tracking-[0.2em]</span></div>
          </div>
        </Section>

        {/* ── Buttons ── */}
        <Section id="buttons" title="Botones">
          <div className="flex flex-col gap-6">
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Variantes</p>
              <div className="flex flex-wrap gap-3">
                <Button className="bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed">Primary</Button>
                <Button variant="outline">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive" className="bg-destructive text-destructive-foreground hover:bg-primary-pressed">Destructive</Button>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Tamanos</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary-hover">Small</Button>
                <Button className="bg-primary text-primary-foreground hover:bg-primary-hover">Default</Button>
                <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary-hover">Large</Button>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Estados</p>
              <div className="flex flex-wrap gap-3">
                <Button className="bg-primary text-primary-foreground">Default</Button>
                <Button className="bg-primary-hover text-primary-foreground">Hover</Button>
                <Button className="bg-primary-pressed text-primary-foreground">Pressed</Button>
                <Button disabled className="bg-primary text-primary-foreground">Disabled</Button>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Con iconos</p>
              <div className="flex flex-wrap gap-3">
                <Button className="bg-primary text-primary-foreground hover:bg-primary-hover"><Dumbbell className="mr-2 size-4" />Iniciar sesion</Button>
                <Button variant="outline"><Search className="mr-2 size-4" />Buscar</Button>
              </div>
            </div>
          </div>
        </Section>

        {/* ── Inputs ── */}
        <Section id="inputs" title="Inputs">
          <div className="flex max-w-md flex-col gap-4">
            <div><label className="text-xs text-muted-foreground">Texto</label><Input placeholder="Nombre del ejercicio" className="mt-1 bg-muted/30" /></div>
            <div><label className="text-xs text-muted-foreground">Busqueda</label><div className="relative mt-1"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" /><Input placeholder="Buscar..." className="bg-muted/30 pl-9" /></div></div>
            <div>
              <label className="text-xs text-muted-foreground">Password</label>
              <div className="relative mt-1">
                <Input type={showPw ? "text" : "password"} defaultValue="secreto123" className="bg-muted/30 pr-10" />
                <button onClick={() => setShowPw(!showPw)} className="absolute right-3 top-2.5 text-muted-foreground">{showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Con error</label>
              <Input defaultValue="abc" className="mt-1 border-destructive bg-muted/30" />
              <p className="mt-1 text-xs text-primary">El valor debe ser numerico.</p>
            </div>
            <div><label className="text-xs text-muted-foreground">Deshabilitado</label><Input disabled placeholder="No editable" className="mt-1 bg-muted/30" /></div>
            <div><label className="text-xs text-muted-foreground">Textarea</label><Textarea placeholder="Notas de la sesion..." rows={3} className="mt-1 bg-muted/30" /></div>
          </div>
        </Section>

        {/* ── Controls ── */}
        <Section id="controls" title="Controles & feedback">
          <div className="flex max-w-md flex-col gap-6">
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Switches</p>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3"><Switch id="sw1" defaultChecked /><Label htmlFor="sw1" className="text-sm text-foreground">Modo lesion</Label></div>
                <div className="flex items-center gap-3"><Switch id="sw2" /><Label htmlFor="sw2" className="text-sm text-foreground">Solo completadas</Label></div>
                <div className="flex items-center gap-3"><Switch id="sw3" disabled /><Label htmlFor="sw3" className="text-sm text-muted-foreground">Deshabilitado</Label></div>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Checkboxes</p>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2"><Checkbox id="ch1" defaultChecked /><Label htmlFor="ch1" className="text-sm text-foreground">Press banca</Label></div>
                <div className="flex items-center gap-2"><Checkbox id="ch2" /><Label htmlFor="ch2" className="text-sm text-foreground">Sentadilla</Label></div>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Select</p>
              <Select defaultValue="pecho"><SelectTrigger className="bg-muted/30"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="pecho">Pecho</SelectItem><SelectItem value="espalda">Espalda</SelectItem><SelectItem value="pierna">Pierna</SelectItem></SelectContent></Select>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Slider</p>
              <Slider value={slider} onValueChange={setSlider} min={0} max={100} step={1} />
              <p className="mt-1 text-xs text-muted-foreground">Valor: {slider[0]}%</p>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Progress</p>
              <Progress value={progress} className="h-2" />
              <p className="mt-1 text-xs text-muted-foreground">{progress}% completado</p>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Skeleton</p>
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <div className="flex items-center gap-3"><Skeleton className="size-10 rounded-full" /><div className="flex flex-col gap-1.5"><Skeleton className="h-3 w-24" /><Skeleton className="h-3 w-16" /></div></div>
              </div>
            </div>
          </div>
        </Section>

        {/* ── Cards ── */}
        <Section id="cards" title="Cards">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Metric card */}
            <div className="rounded-xl border border-border bg-card p-4 text-center">
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">KM Totales</p>
              <p className="mt-1 text-2xl font-bold text-card-foreground">127.5</p>
              <p className="mt-0.5 text-xs text-success">+12% vs mes anterior</p>
            </div>
            {/* Header card */}
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="mb-2 flex items-center justify-between">
                <h4 className="text-sm font-bold text-card-foreground">Rutina activa</h4>
                <Badge className="bg-success/20 text-success text-[10px]">Activa</Badge>
              </div>
              <p className="text-xs text-muted-foreground">Push / Pull / Legs</p>
              <p className="text-xs text-muted-foreground">3 dias, 11 ejercicios</p>
            </div>
            {/* Action card */}
            <div className="rounded-xl border border-border bg-card p-4">
              <h4 className="mb-2 text-sm font-bold text-card-foreground">Sesion de hoy</h4>
              <p className="mb-3 text-xs text-muted-foreground">4 ejercicios + running</p>
              <div className="flex gap-2">
                <Button size="sm" className="flex-1 bg-primary text-primary-foreground hover:bg-primary-hover text-xs">Continuar</Button>
                <Button size="sm" variant="outline" className="text-xs">Completar</Button>
              </div>
            </div>
          </div>
        </Section>

        {/* ── Tabs & Nav ── */}
        <Section id="tabs" title="Tabs & navegacion">
          <div className="flex flex-col gap-6">
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Tab bar</p>
              <Tabs defaultValue="t1">
                <TabsList className="w-full bg-muted/30"><TabsTrigger value="t1" className="flex-1 text-xs data-[state=active]:bg-card data-[state=active]:text-foreground">Base de ejercicios</TabsTrigger><TabsTrigger value="t2" className="flex-1 text-xs data-[state=active]:bg-card data-[state=active]:text-foreground">Rutinas</TabsTrigger></TabsList>
                <TabsContent value="t1"><p className="py-4 text-sm text-muted-foreground">Contenido de la primera tab.</p></TabsContent>
                <TabsContent value="t2"><p className="py-4 text-sm text-muted-foreground">Contenido de la segunda tab.</p></TabsContent>
              </Tabs>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Bottom Nav (mobile)</p>
              <div className="relative rounded-xl border border-border bg-background/95 px-2 py-2">
                <div className="flex items-center justify-around">
                  {[{ icon: Dumbbell, label: "Hoy", active: true }, { icon: CalendarDays, label: "Calendario", active: false }, { icon: FileText, label: "Ejercicios", active: false }, { icon: BarChart3, label: "Informes", active: false }].map((item) => (
                    <div key={item.label} className={`flex flex-col items-center gap-0.5 rounded-lg px-4 py-1.5 ${item.active ? "text-primary" : "text-muted-foreground"}`}>
                      <item.icon className="size-5" />
                      <span className="text-[10px] font-medium">{item.label}</span>
                      {item.active && <div className="mt-0.5 h-0.5 w-4 rounded-full bg-primary" />}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Sticky Action Bar</p>
              <div className="flex gap-3 rounded-xl border border-border bg-card/95 px-4 py-3">
                <Button className="flex-1 bg-primary text-primary-foreground hover:bg-primary-hover">Guardar</Button>
                <Button variant="outline" className="flex-1">Completar</Button>
              </div>
            </div>
          </div>
        </Section>

        {/* ── Badges ── */}
        <Section id="badges" title="Badges & chips">
          <div className="flex flex-col gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Badges estaticos</p>
              <div className="flex flex-wrap gap-2">
                <Badge>Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="destructive">Destructive</Badge>
                <Badge className="bg-success/20 text-success">Activa</Badge>
                <Badge className="bg-primary/10 text-primary">De rutina</Badge>
                <Badge className="bg-gold/20 text-gold">Premium</Badge>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Chips interactivos (seleccionables)</p>
              <div className="flex flex-wrap gap-2">
                {["pecho", "espalda", "pierna", "brazo", "hombro"].map((c) => (
                  <button key={c} onClick={() => toggleChip(c)} className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${selectedChips.includes(c) ? "bg-primary text-primary-foreground" : "border border-border bg-muted/30 text-muted-foreground hover:bg-muted"}`}>{c}</button>
                ))}
              </div>
            </div>
          </div>
        </Section>

        {/* ── Alerts ── */}
        <Section id="alerts" title="Alerts & feedback">
          <div className="flex flex-col gap-3">
            <Alert className="border-success/30 bg-success/5"><CheckCircle2 className="size-4 text-success" /><AlertTitle className="text-success">Sesion guardada</AlertTitle><AlertDescription className="text-muted-foreground">Los cambios fueron guardados correctamente.</AlertDescription></Alert>
            <Alert className="border-warning/30 bg-warning/5"><AlertTriangle className="size-4 text-warning" /><AlertTitle className="text-warning">Atencion</AlertTitle><AlertDescription className="text-muted-foreground">Hay series sin completar en la sesion.</AlertDescription></Alert>
            <Alert className="border-primary/30 bg-primary/5"><AlertCircle className="size-4 text-primary" /><AlertTitle className="text-primary">Error</AlertTitle><AlertDescription className="text-muted-foreground">La distancia debe ser mayor a 0.</AlertDescription></Alert>
            <Alert className="border-muted-foreground/30 bg-muted/30"><Info className="size-4 text-muted-foreground" /><AlertTitle className="text-foreground">Informacion</AlertTitle><AlertDescription className="text-muted-foreground">La rutina es una plantilla. La carga real se hace en Ejercicios del dia.</AlertDescription></Alert>
          </div>
        </Section>

        {/* ── Dialogs ── */}
        <Section id="dialogs" title="Dialogs / modales">
          <div className="flex flex-wrap gap-3">
            <Dialog>
              <DialogTrigger asChild><Button variant="outline">Form dialog</Button></DialogTrigger>
              <DialogContent className="bg-card text-card-foreground sm:max-w-md">
                <DialogHeader><DialogTitle>Nuevo ejercicio</DialogTitle></DialogHeader>
                <div className="flex flex-col gap-3">
                  <Input placeholder="Nombre" className="bg-muted/30" />
                  <Select><SelectTrigger className="bg-muted/30"><SelectValue placeholder="Musculo" /></SelectTrigger><SelectContent><SelectItem value="pecho">Pecho</SelectItem><SelectItem value="espalda">Espalda</SelectItem></SelectContent></Select>
                </div>
                <DialogFooter><DialogClose asChild><Button variant="outline">Cancelar</Button></DialogClose><Button className="bg-primary text-primary-foreground hover:bg-primary-hover">Guardar</Button></DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog>
              <DialogTrigger asChild><Button variant="destructive" className="bg-destructive text-destructive-foreground hover:bg-primary-pressed">Destructive dialog</Button></DialogTrigger>
              <DialogContent className="bg-card text-card-foreground sm:max-w-sm">
                <DialogHeader><DialogTitle>Eliminar ejercicio?</DialogTitle></DialogHeader>
                <p className="text-sm text-muted-foreground">Esta accion no se puede deshacer. El ejercicio sera removido permanentemente.</p>
                <DialogFooter><DialogClose asChild><Button variant="outline">Cancelar</Button></DialogClose><Button className="bg-destructive text-destructive-foreground hover:bg-primary-pressed">Eliminar</Button></DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog>
              <DialogTrigger asChild><Button variant="outline">Info dialog</Button></DialogTrigger>
              <DialogContent className="bg-card text-card-foreground sm:max-w-sm">
                <DialogHeader><DialogTitle>Parciales</DialogTitle></DialogHeader>
                <div className="flex flex-col gap-1.5">
                  {[{ n: 1, d: "1km", t: "05:30", p: "5:30" }, { n: 2, d: "1km", t: "05:35", p: "5:35" }, { n: 3, d: "0.5km", t: "03:00", p: "6:00" }].map((sp) => (
                    <div key={sp.n} className="flex items-center justify-between rounded-lg border border-border bg-background/50 px-3 py-2 text-sm">
                      <span className="text-muted-foreground">#{sp.n} ({sp.d})</span>
                      <span className="font-medium text-foreground">{sp.t} - {sp.p} min/km</span>
                    </div>
                  ))}
                </div>
                <DialogFooter><DialogClose asChild><Button variant="outline">Cerrar</Button></DialogClose></DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </Section>

        {/* ── Lists ── */}
        <Section id="list" title="Listas & acordeones">
          <div className="flex max-w-2xl flex-col gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Lista simple (mobile card list)</p>
              <div className="flex flex-col gap-2">
                {[{ name: "Press banca", cat: "pecho", eq: "barra" }, { name: "Sentadilla", cat: "pierna", eq: "barra" }, { name: "Curl biceps", cat: "brazo", eq: "mancuerna" }].map((ex) => (
                  <div key={ex.name} className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-semibold text-card-foreground">{ex.name}</span>
                      <div className="flex gap-1"><Badge variant="outline" className="text-[10px]">{ex.cat}</Badge><Badge variant="outline" className="text-[10px]">{ex.eq}</Badge></div>
                    </div>
                    <ArrowRight className="size-4 text-muted-foreground" />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Accordion</p>
              <Accordion type="single" collapsible className="flex flex-col gap-2">
                {["Press banca", "Press militar", "Sentadilla"].map((name) => (
                  <AccordionItem key={name} value={name} className="rounded-lg border border-border bg-card px-3">
                    <AccordionTrigger className="py-3 text-sm font-semibold text-foreground hover:no-underline">{name}</AccordionTrigger>
                    <AccordionContent className="pb-3">
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between rounded-lg border border-border bg-background/50 p-2.5">
                          <span className="text-xs text-muted-foreground">Serie 1</span>
                          <span className="text-sm font-medium text-foreground">80kg x 10</span>
                        </div>
                        <div className="flex items-center justify-between rounded-lg border border-border bg-background/50 p-2.5">
                          <span className="text-xs text-muted-foreground">Serie 2</span>
                          <span className="text-sm font-medium text-foreground">85kg x 8</span>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </Section>

        {/* ── CalendarGrid ── */}
        <Section id="calendar" title="CalendarGrid">
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">Vista mensual (7 columnas) en desktop. En mobile se puede alternar entre vista Mes y Agenda con el toggle superior. Cada celda muestra chips de Gym/Run, indicador de estado (completado/borrador) y un icono de lesion si corresponde. Al tocar un dia con sesion se abre el DaySummaryModal.</p>
            <div className="rounded-xl border border-border bg-card p-4">
              <CalendarGrid
                sessions={MOCK_HISTORY}
                onSelectDate={handleCalendarSelect}
                selectedDate={calSelectedDate}
              />
            </div>
          </div>
        </Section>

        {/* ── DaySummaryModal ── */}
        <Section id="daysummary" title="DaySummaryModal">
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">Modal full-screen en mobile, centrado en desktop. Muestra la fecha seleccionada, badges de estado/Gym/Run/Lesion, secciones colapsables de Musculacion (ejercicios expandibles con sets/peso/reps y best-set preview) y Running (distancia/duracion/pace + parciales con "Ver todos"). Incluye boton "Ir a Ejercicios del dia". Si no hay sesion muestra empty state con CTA.</p>
            <div className="flex flex-wrap gap-3">
              {MOCK_HISTORY.slice(0, 3).map((s) => (
                <Button
                  key={s.date}
                  variant="outline"
                  onClick={() => { setSummarySession(s); setCalSelectedDate(s.date); setSummaryOpen(true) }}
                  className="text-xs"
                >
                  {s.date} {s.exercises.length > 0 && "- Gym"} {s.running && "- Run"}
                </Button>
              ))}
              <Button
                variant="outline"
                onClick={() => { setSummarySession(null); setCalSelectedDate("2026-02-20"); setSummaryOpen(true) }}
                className="text-xs border-dashed"
              >
                Empty state (sin datos)
              </Button>
            </div>
          </div>
          <DaySummaryModal session={summarySession} selectedDate={calSelectedDate} open={summaryOpen} onOpenChange={setSummaryOpen} />
        </Section>

        {/* ── Shell ── */}
        <Section id="shell" title="App Shell">
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">El App Shell provee layout consistente con sidebar en desktop y bottom nav en mobile. Incluye slot para StickyActionBar que se posiciona arriba del bottom nav sin solapamiento.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Desktop sidebar preview */}
              <div className="overflow-hidden rounded-xl border border-border">
                <div className="flex">
                  <div className="flex w-40 flex-col border-r border-sidebar-border bg-sidebar p-3">
                    <div className="mb-4 flex items-center gap-2">
                      <div className="flex size-6 items-center justify-center rounded-md bg-primary"><Flame className="size-3 text-primary-foreground" /></div>
                      <span className="text-xs font-bold text-sidebar-foreground">Limit Breaker</span>
                    </div>
                    {[{ icon: Dumbbell, label: "Hoy", active: true }, { icon: CalendarDays, label: "Calendario", active: false }, { icon: FileText, label: "Ejercicios", active: false }, { icon: BarChart3, label: "Informes", active: false }].map((item) => (
                      <div key={item.label} className={`mb-1 flex items-center gap-2 rounded-md px-2 py-1.5 text-xs ${item.active ? "bg-sidebar-accent text-primary" : "text-sidebar-foreground/70"}`}>
                        <item.icon className="size-3.5" />{item.label}
                      </div>
                    ))}
                    <div className="mt-auto flex items-center gap-2 border-t border-sidebar-border px-2 py-2 text-xs text-sidebar-foreground/70"><Settings className="size-3.5" />Ajustes</div>
                  </div>
                  <div className="flex-1 bg-background p-3"><p className="text-xs text-muted-foreground">Contenido de la pagina</p></div>
                </div>
              </div>
              {/* Mobile preview */}
              <div className="overflow-hidden rounded-xl border border-border">
                <div className="flex flex-col">
                  <div className="flex items-center justify-between border-b border-border bg-background/90 px-3 py-2">
                    <div className="flex items-center gap-1.5"><div className="flex size-5 items-center justify-center rounded-md bg-primary"><Flame className="size-2.5 text-primary-foreground" /></div><span className="text-[10px] font-bold text-foreground">Limit Breaker</span></div>
                    <Settings className="size-3 text-muted-foreground" />
                  </div>
                  <div className="bg-background p-3"><p className="text-xs text-muted-foreground">Contenido</p></div>
                  <div className="flex gap-3 border-t border-border bg-card/95 px-3 py-2"><Button size="sm" className="flex-1 bg-primary text-primary-foreground text-[10px] h-7">Guardar</Button><Button size="sm" variant="outline" className="flex-1 text-[10px] h-7">Completar</Button></div>
                  <div className="flex items-center justify-around border-t border-border bg-background/95 px-2 py-1.5">
                    {[{ icon: Dumbbell, label: "Hoy", active: true }, { icon: CalendarDays, label: "Calendario", active: false }, { icon: FileText, label: "Ejercicios", active: false }, { icon: BarChart3, label: "Informes", active: false }].map((item) => (
                      <div key={item.label} className={`flex flex-col items-center gap-0 ${item.active ? "text-primary" : "text-muted-foreground"}`}>
                        <item.icon className="size-3.5" />
                        <span className="text-[8px] font-medium">{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-6 sm:px-6">
          <span className="text-xs text-muted-foreground">Limit Breaker Tracker - UI Kit</span>
          <span className="font-mono text-[10px] text-muted-foreground">390px base / responsive</span>
        </div>
      </footer>
    </div>
  )
}
