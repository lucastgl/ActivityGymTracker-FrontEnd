import type {
  DaySession,
  ExerciseDBItem,
  Routine,
  RoutineDayExercise,
  BodyMeasurement,
  HistoricalDaySession,
} from "./types"

function uid() {
  return Math.random().toString(36).slice(2, 9)
}

// ── Exercise database ────────────────────────────────────────────
export const EXERCISE_DB: ExerciseDBItem[] = [
  { id: "e1", name: "Press banca", categoryMuscle: "pecho", equipment: "barra", laterality: "bilateral", active: true, youtubeUrl: "https://www.youtube.com/watch?v=rT7DgCr-3pg" },
  { id: "e2", name: "Press inclinado", categoryMuscle: "pecho", equipment: "mancuerna", laterality: "bilateral", active: true, youtubeUrl: "https://www.youtube.com/watch?v=8iPEnn-ltC8" },
  { id: "e3", name: "Aperturas", categoryMuscle: "pecho", equipment: "mancuerna", laterality: "bilateral", active: true },
  { id: "e4", name: "Press militar", categoryMuscle: "hombro", equipment: "barra", laterality: "bilateral", active: true, youtubeUrl: "https://www.youtube.com/watch?v=2yjwXTZQDDI" },
  { id: "e5", name: "Elevaciones laterales", categoryMuscle: "hombro", equipment: "mancuerna", laterality: "bilateral", active: true },
  { id: "e6", name: "Sentadilla", categoryMuscle: "pierna", equipment: "barra", laterality: "bilateral", active: true, youtubeUrl: "https://www.youtube.com/watch?v=ultWZbUMPL8" },
  { id: "e7", name: "Curl biceps", categoryMuscle: "brazo", equipment: "mancuerna", laterality: "unilateral", active: true },
  { id: "e8", name: "Triceps polea", categoryMuscle: "brazo", equipment: "polea", laterality: "bilateral", active: true },
  { id: "e9", name: "Remo con barra", categoryMuscle: "espalda", equipment: "barra", laterality: "bilateral", active: true, youtubeUrl: "https://www.youtube.com/watch?v=kBWAon7ItDw" },
  { id: "e10", name: "Jalones al pecho", categoryMuscle: "espalda", equipment: "polea", laterality: "bilateral", active: true },
  { id: "e11", name: "Remo mancuerna", categoryMuscle: "espalda", equipment: "mancuerna", laterality: "unilateral", active: true },
  { id: "e12", name: "Prensa", categoryMuscle: "pierna", equipment: "maquina", laterality: "bilateral", active: true },
  { id: "e13", name: "Extension cuadriceps", categoryMuscle: "pierna", equipment: "maquina", laterality: "bilateral", active: true },
  { id: "e14", name: "Face pull", categoryMuscle: "hombro", equipment: "polea", laterality: "bilateral", active: true },
  { id: "e15", name: "Curl martillo", categoryMuscle: "brazo", equipment: "mancuerna", laterality: "unilateral", active: false },
]

export const MUSCLES = [...new Set(EXERCISE_DB.map((e) => e.categoryMuscle))]
export const EQUIPMENT_LIST = [...new Set(EXERCISE_DB.map((e) => e.equipment))]
export const LATERALITIES = ["bilateral", "unilateral"] as const

// ── Routines ─────────────────────────────────────────────────────

function makeRoutineExercise(exId: string, order: number, plannedSets = 4, setType: "simple" | "dropset" = "simple", dropsPerSet = 3): RoutineDayExercise {
  const ex = EXERCISE_DB.find((e) => e.id === exId)!
  return { id: uid(), exerciseId: ex.id, name: ex.name, categoryMuscle: ex.categoryMuscle, equipment: ex.equipment, laterality: ex.laterality, plannedSets, setType, dropsPerSet, order }
}

export const MOCK_ROUTINES: Routine[] = [
  {
    id: "r1", name: "Push / Pull / Legs", active: true, notes: "Rutina principal de 3 dias.",
    days: [
      { id: "d1", dayKey: "A - Push", exercises: [makeRoutineExercise("e1", 0, 4), makeRoutineExercise("e2", 1, 3, "dropset"), makeRoutineExercise("e4", 2, 4), makeRoutineExercise("e5", 3, 3)] },
      { id: "d2", dayKey: "B - Pull", exercises: [makeRoutineExercise("e9", 0, 4), makeRoutineExercise("e10", 1, 3), makeRoutineExercise("e11", 2, 3), makeRoutineExercise("e7", 3, 3, "dropset")] },
      { id: "d3", dayKey: "C - Legs", exercises: [makeRoutineExercise("e6", 0, 5), makeRoutineExercise("e12", 1, 4), makeRoutineExercise("e13", 2, 3)] },
    ],
  },
  {
    id: "r2", name: "Upper / Lower", active: true, notes: "",
    days: [
      { id: "d4", dayKey: "Dia 1 - Upper", exercises: [makeRoutineExercise("e1", 0, 4), makeRoutineExercise("e9", 1, 4), makeRoutineExercise("e4", 2, 3), makeRoutineExercise("e7", 3, 3), makeRoutineExercise("e8", 4, 3)] },
      { id: "d5", dayKey: "Dia 2 - Lower", exercises: [makeRoutineExercise("e6", 0, 5), makeRoutineExercise("e12", 1, 4), makeRoutineExercise("e13", 2, 3)] },
    ],
  },
  { id: "r3", name: "Full Body 3x", active: false, notes: "Desactivada temporalmente.", days: [] },
]

// ── Today's session mock ─────────────────────────────────────────

export function createEmptySession(date: string): DaySession {
  return { date, status: "borrador", injuryMode: false, notes: "", activeRoutineId: null, activeRoutineDayId: null, exercises: [], running: null }
}

export const MOCK_SESSION: DaySession = {
  date: new Date().toISOString().split("T")[0],
  status: "borrador",
  injuryMode: false,
  notes: "Sesion de ejemplo con rutina activa.",
  activeRoutineId: "r1",
  activeRoutineDayId: "d1",
  exercises: [
    {
      id: uid(), exerciseId: "e1", name: "Press banca", categoryMuscle: "pecho", equipment: "barra", laterality: "bilateral", origin: "rutina",
      sets: [
        { id: uid(), type: "simple", weightKg: 80, reps: 10, drops: [] },
        { id: uid(), type: "simple", weightKg: 85, reps: 8, drops: [] },
        { id: uid(), type: "simple", weightKg: 90, reps: 6, drops: [] },
        { id: uid(), type: "simple", weightKg: 80, reps: 10, drops: [] },
      ],
    },
    {
      id: uid(), exerciseId: "e2", name: "Press inclinado", categoryMuscle: "pecho", equipment: "mancuerna", laterality: "bilateral", origin: "rutina",
      sets: [
        { id: uid(), type: "dropset", weightKg: 30, reps: 10, drops: [{ weightKg: 24, reps: 8 }, { weightKg: 18, reps: 12 }] },
        { id: uid(), type: "dropset", weightKg: 30, reps: 8, drops: [{ weightKg: 24, reps: 8 }, { weightKg: 18, reps: 10 }] },
        { id: uid(), type: "dropset", weightKg: 28, reps: 10, drops: [{ weightKg: 22, reps: 8 }, { weightKg: 16, reps: 12 }] },
      ],
    },
    {
      id: uid(), exerciseId: "e4", name: "Press militar", categoryMuscle: "hombro", equipment: "barra", laterality: "bilateral", origin: "rutina",
      sets: [
        { id: uid(), type: "simple", weightKg: 50, reps: 8, drops: [] },
        { id: uid(), type: "simple", weightKg: 50, reps: 8, drops: [] },
        { id: uid(), type: "simple", weightKg: 45, reps: 10, drops: [] },
        { id: uid(), type: "simple", weightKg: 45, reps: 10, drops: [] },
      ],
    },
  ],
  running: {
    distanceKm: 7.5, durationTotal: "00:42:30", paceAvg: "5:40",
    splits: [
      { index: 0, distanceKm: 1, time: "05:30", pace: "5:30" },
      { index: 1, distanceKm: 1, time: "05:35", pace: "5:35" },
      { index: 2, distanceKm: 1, time: "05:40", pace: "5:40" },
      { index: 3, distanceKm: 1, time: "05:45", pace: "5:45" },
      { index: 4, distanceKm: 1, time: "05:50", pace: "5:50" },
      { index: 5, distanceKm: 1, time: "05:40", pace: "5:40" },
      { index: 6, distanceKm: 1, time: "05:30", pace: "5:30" },
      { index: 7, distanceKm: 0.5, time: "03:00", pace: "6:00" },
    ],
    comment: "Buen ritmo, ultimo parcial mas lento.",
  },
}

// ── Body measurements ────────────────────────────────────────────
export const MOCK_MEASUREMENTS: BodyMeasurement[] = [
  { id: "m1", date: "2026-01-06", weightKg: 82.5, fatPercent: 18.2, musclePercent: 42.1 },
  { id: "m2", date: "2026-01-20", weightKg: 81.8, fatPercent: 17.8, musclePercent: 42.4 },
  { id: "m3", date: "2026-02-03", weightKg: 81.2, fatPercent: 17.3, musclePercent: 42.8 },
  { id: "m4", date: "2026-02-13", weightKg: 80.5, fatPercent: 16.9, musclePercent: 43.1 },
]

// ── Historical sessions ──────────────────────────────────────────
export const MOCK_HISTORY: HistoricalDaySession[] = [
  {
    date: "2026-02-10", status: "completado", injuryMode: false,
    exercises: [
      { exerciseId: "e1", name: "Press banca", categoryMuscle: "pecho", equipment: "barra", laterality: "bilateral", sets: [{ type: "simple", weightKg: 85, reps: 8, drops: [] }, { type: "simple", weightKg: 90, reps: 6, drops: [] }] },
      { exerciseId: "e4", name: "Press militar", categoryMuscle: "hombro", equipment: "barra", laterality: "bilateral", sets: [{ type: "simple", weightKg: 52, reps: 8, drops: [] }] },
    ],
    running: { distanceKm: 5, durationTotal: "00:27:30", paceAvg: "5:30", splits: [{ distanceKm: 1, time: "05:25", pace: "5:25" }, { distanceKm: 1, time: "05:30", pace: "5:30" }, { distanceKm: 1, time: "05:35", pace: "5:35" }, { distanceKm: 1, time: "05:30", pace: "5:30" }, { distanceKm: 1, time: "05:30", pace: "5:30" }], comment: "" },
  },
  {
    date: "2026-02-07", status: "completado", injuryMode: false,
    exercises: [
      { exerciseId: "e6", name: "Sentadilla", categoryMuscle: "pierna", equipment: "barra", laterality: "bilateral", sets: [{ type: "simple", weightKg: 100, reps: 8, drops: [] }, { type: "simple", weightKg: 110, reps: 5, drops: [] }] },
      { exerciseId: "e9", name: "Remo con barra", categoryMuscle: "espalda", equipment: "barra", laterality: "bilateral", sets: [{ type: "simple", weightKg: 70, reps: 10, drops: [] }] },
    ],
    running: null,
  },
  {
    date: "2026-02-03", status: "completado", injuryMode: false,
    exercises: [
      { exerciseId: "e1", name: "Press banca", categoryMuscle: "pecho", equipment: "barra", laterality: "bilateral", sets: [{ type: "simple", weightKg: 80, reps: 10, drops: [] }, { type: "simple", weightKg: 87, reps: 6, drops: [] }] },
      { exerciseId: "e7", name: "Curl biceps", categoryMuscle: "brazo", equipment: "mancuerna", laterality: "unilateral", sets: [{ type: "dropset", weightKg: 16, reps: 10, drops: [{ weightKg: 12, reps: 8 }] }] },
    ],
    running: { distanceKm: 10, durationTotal: "00:58:00", paceAvg: "5:48", splits: [{ distanceKm: 1, time: "05:40", pace: "5:40" }, { distanceKm: 1, time: "05:45", pace: "5:45" }, { distanceKm: 1, time: "05:50", pace: "5:50" }, { distanceKm: 1, time: "05:48", pace: "5:48" }, { distanceKm: 1, time: "05:50", pace: "5:50" }, { distanceKm: 1, time: "05:52", pace: "5:52" }, { distanceKm: 1, time: "05:55", pace: "5:55" }, { distanceKm: 1, time: "05:50", pace: "5:50" }, { distanceKm: 1, time: "05:45", pace: "5:45" }, { distanceKm: 1, time: "05:45", pace: "5:45" }], comment: "10K completo" },
  },
  {
    date: "2026-01-28", status: "completado", injuryMode: true,
    exercises: [
      { exerciseId: "e8", name: "Triceps polea", categoryMuscle: "brazo", equipment: "polea", laterality: "bilateral", sets: [{ type: "simple", weightKg: 30, reps: 12, drops: [] }] },
    ],
    running: null,
  },
  {
    date: "2026-01-20", status: "completado", injuryMode: false,
    exercises: [
      { exerciseId: "e1", name: "Press banca", categoryMuscle: "pecho", equipment: "barra", laterality: "bilateral", sets: [{ type: "simple", weightKg: 78, reps: 10, drops: [] }] },
      { exerciseId: "e6", name: "Sentadilla", categoryMuscle: "pierna", equipment: "barra", laterality: "bilateral", sets: [{ type: "simple", weightKg: 95, reps: 8, drops: [] }] },
    ],
    running: { distanceKm: 5, durationTotal: "00:28:00", paceAvg: "5:36", splits: [{ distanceKm: 1, time: "05:30", pace: "5:30" }, { distanceKm: 1, time: "05:35", pace: "5:35" }, { distanceKm: 1, time: "05:38", pace: "5:38" }, { distanceKm: 1, time: "05:40", pace: "5:40" }, { distanceKm: 1, time: "05:37", pace: "5:37" }], comment: "" },
  },
  // extra sessions across February for calendar density
  {
    date: "2026-02-12", status: "borrador", injuryMode: false,
    exercises: [],
    running: { distanceKm: 3, durationTotal: "00:17:00", paceAvg: "5:40", splits: [{ distanceKm: 1, time: "05:35", pace: "5:35" }, { distanceKm: 1, time: "05:40", pace: "5:40" }, { distanceKm: 1, time: "05:45", pace: "5:45" }], comment: "Trote suave" },
  },
  {
    date: "2026-02-14", status: "completado", injuryMode: false,
    exercises: [
      { exerciseId: "e4", name: "Press militar", categoryMuscle: "hombro", equipment: "barra", laterality: "bilateral", sets: [{ type: "simple", weightKg: 55, reps: 7, drops: [] }, { type: "simple", weightKg: 55, reps: 6, drops: [] }] },
      { exerciseId: "e5", name: "Elevaciones laterales", categoryMuscle: "hombro", equipment: "mancuerna", laterality: "bilateral", sets: [{ type: "simple", weightKg: 12, reps: 15, drops: [] }] },
    ],
    running: null,
  },
  {
    date: "2026-02-15", status: "completado", injuryMode: false,
    exercises: [
      { exerciseId: "e1", name: "Press banca", categoryMuscle: "pecho", equipment: "barra", laterality: "bilateral", sets: [{ type: "simple", weightKg: 90, reps: 6, drops: [] }, { type: "simple", weightKg: 85, reps: 8, drops: [] }, { type: "simple", weightKg: 80, reps: 10, drops: [] }] },
      { exerciseId: "e2", name: "Press inclinado", categoryMuscle: "pecho", equipment: "mancuerna", laterality: "bilateral", sets: [{ type: "dropset", weightKg: 32, reps: 10, drops: [{ weightKg: 26, reps: 8 }, { weightKg: 20, reps: 12 }] }] },
      { exerciseId: "e8", name: "Triceps polea", categoryMuscle: "brazo", equipment: "polea", laterality: "bilateral", sets: [{ type: "simple", weightKg: 35, reps: 12, drops: [] }, { type: "simple", weightKg: 35, reps: 10, drops: [] }] },
    ],
    running: { distanceKm: 5, durationTotal: "00:27:00", paceAvg: "5:24", splits: [{ distanceKm: 1, time: "05:20", pace: "5:20" }, { distanceKm: 1, time: "05:22", pace: "5:22" }, { distanceKm: 1, time: "05:25", pace: "5:25" }, { distanceKm: 1, time: "05:28", pace: "5:28" }, { distanceKm: 1, time: "05:25", pace: "5:25" }], comment: "PR 5K!" },
  },
  {
    date: "2026-02-05", status: "completado", injuryMode: true,
    exercises: [
      { exerciseId: "e10", name: "Jalones al pecho", categoryMuscle: "espalda", equipment: "polea", laterality: "bilateral", sets: [{ type: "simple", weightKg: 55, reps: 10, drops: [] }] },
    ],
    running: null,
  },
  {
    date: "2026-02-09", status: "borrador", injuryMode: false,
    exercises: [
      { exerciseId: "e12", name: "Prensa", categoryMuscle: "pierna", equipment: "maquina", laterality: "bilateral", sets: [{ type: "simple", weightKg: 150, reps: 12, drops: [] }] },
      { exerciseId: "e13", name: "Extension cuadriceps", categoryMuscle: "pierna", equipment: "maquina", laterality: "bilateral", sets: [{ type: "simple", weightKg: 40, reps: 15, drops: [] }] },
    ],
    running: null,
  },
  {
    date: "2026-01-15", status: "completado", injuryMode: false,
    exercises: [
      { exerciseId: "e9", name: "Remo con barra", categoryMuscle: "espalda", equipment: "barra", laterality: "bilateral", sets: [{ type: "simple", weightKg: 65, reps: 10, drops: [] }] },
    ],
    running: { distanceKm: 8, durationTotal: "00:46:00", paceAvg: "5:45", splits: [{ distanceKm: 1, time: "05:40", pace: "5:40" }, { distanceKm: 1, time: "05:42", pace: "5:42" }, { distanceKm: 1, time: "05:45", pace: "5:45" }, { distanceKm: 1, time: "05:48", pace: "5:48" }, { distanceKm: 1, time: "05:45", pace: "5:45" }, { distanceKm: 1, time: "05:46", pace: "5:46" }, { distanceKm: 1, time: "05:48", pace: "5:48" }, { distanceKm: 1, time: "05:46", pace: "5:46" }], comment: "" },
  },
]
