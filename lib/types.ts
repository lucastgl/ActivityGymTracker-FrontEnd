// ── Set types ────────────────────────────────────────────────────
export type SetType = "simple" | "dropset"

export interface SetDrop {
  weightKg: number | null
  reps: number | null
}

export interface ExerciseSet {
  id: string
  type: SetType
  weightKg: number | null
  reps: number | null
  drops: SetDrop[]
}

// ── Exercise DB ──────────────────────────────────────────────────
export interface ExerciseDBItem {
  id: string
  name: string
  categoryMuscle: string
  equipment: string
  laterality: "unilateral" | "bilateral"
  active: boolean
  youtubeUrl?: string
}

// ── Session status ───────────────────────────────────────────────
export type SessionStatus = "borrador" | "completado"

// ── Day session exercise ─────────────────────────────────────────
export interface SessionExercise {
  id: string
  exerciseId: string
  name: string
  categoryMuscle: string
  equipment: string
  laterality: "unilateral" | "bilateral"
  origin: "rutina" | "manual"
  sets: ExerciseSet[]
}

// ── Running ──────────────────────────────────────────────────────
export interface RunningSplit {
  index: number
  distanceKm: number
  time: string
  pace: string
}

export interface RunningSession {
  distanceKm: number | null
  durationTotal: string
  paceAvg: string
  splits: RunningSplit[]
  comment: string
}

// ── Day session ──────────────────────────────────────────────────
export interface DaySession {
  date: string
  status: SessionStatus
  injuryMode: boolean
  notes: string
  activeRoutineId: string | null
  activeRoutineDayId: string | null
  exercises: SessionExercise[]
  running: RunningSession | null
}

// ── Body Measurements ────────────────────────────────────────────
export interface BodyMeasurement {
  id: string
  date: string
  weightKg: number
  fatPercent: number
  musclePercent: number
}

// ── Historical session (for reports) ─────────────────────────────
export interface HistoricalSessionExercise {
  exerciseId: string
  name: string
  categoryMuscle: string
  equipment: string
  laterality: "unilateral" | "bilateral"
  sets: {
    type: SetType
    weightKg: number | null
    reps: number | null
    drops: { weightKg: number | null; reps: number | null }[]
  }[]
}

export interface HistoricalRunningSession {
  distanceKm: number
  durationTotal: string
  paceAvg: string
  splits: { distanceKm: number; time: string; pace: string }[]
  comment: string
}

export interface HistoricalDaySession {
  date: string
  status: SessionStatus
  injuryMode: boolean
  exercises: HistoricalSessionExercise[]
  running: HistoricalRunningSession | null
}

// ── Routines (template builder) ──────────────────────────────────
export interface RoutineDayExercise {
  id: string
  exerciseId: string
  name: string
  categoryMuscle: string
  equipment: string
  laterality: "unilateral" | "bilateral"
  plannedSets: number
  setType: SetType
  dropsPerSet: number
  order: number
}

export interface RoutineDay {
  id: string
  dayKey: string
  exercises: RoutineDayExercise[]
}

export interface Routine {
  id: string
  name: string
  active: boolean
  notes: string
  days: RoutineDay[]
}
