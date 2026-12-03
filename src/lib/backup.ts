import { mergeCategories, normalizeSettings } from './defaults'
import { normalizeExtra } from './extra'
import type { AppState, BackupFile, Category, Debt, Exercise, Food, HabitLog, Meal, Measurement, Settings, StepLog, Task, Transaction, WaterLog, WeightLog, WorkoutEntry } from '../types'

const LIST_KEYS = [
  'tasks',
  'habitLogs',
  'transactions',
  'categories',
  'debts',
  'weights',
  'measurements',
  'workouts',
  'customExercises',
  'steps',
  'water',
  'meals',
  'customFoods',
] as const

export function buildBackup(state: AppState): BackupFile {
  return {
    app: 'dhinam',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: { ...state, extra: { ...state.extra, lock: null } },
  }
}

export function parseBackup(raw: unknown): AppState | null {
  if (!raw || typeof raw !== 'object') return null
  const file = raw as Partial<BackupFile>
  if (file.app !== 'dhinam' || file.version !== 1 || !file.data || typeof file.data !== 'object') return null
  const data = file.data as Partial<AppState>
  return {
    tasks: asArray(data.tasks).map(asTask).filter((item): item is Task => item !== null),
    habitLogs: asArray(data.habitLogs).map(asHabit).filter((item): item is HabitLog => item !== null),
    transactions: asArray(data.transactions).map(asTx).filter((item): item is Transaction => item !== null),
    categories: mergeCategories(asArray(data.categories).map(asCategory).filter((item): item is Category => item !== null)),
    debts: asArray(data.debts).map(asDebt).filter((item): item is Debt => item !== null),
    weights: asArray(data.weights).map(asWeight).filter((item): item is WeightLog => item !== null),
    measurements: asArray(data.measurements).map(asMeasure).filter((item): item is Measurement => item !== null),
    workouts: asArray(data.workouts).map(asWorkout).filter((item): item is WorkoutEntry => item !== null),
    customExercises: asArray(data.customExercises).map(asExercise).filter((item): item is Exercise => item !== null),
    steps: asArray(data.steps).map(asSteps).filter((item): item is StepLog => item !== null),
    water: asArray(data.water).map(asWater).filter((item): item is WaterLog => item !== null),
    meals: asArray(data.meals).map(asMeal).filter((item): item is Meal => item !== null),
    customFoods: asArray(data.customFoods).map(asFood).filter((item): item is Food => item !== null),
    settings: normalizeSettings(data.settings as Partial<Settings> | undefined),
    extra: { ...normalizeExtra(data.extra), lock: null },
  }
}

export const STATE_KEYS = [...LIST_KEYS, 'settings', 'extra'] as const

function positiveNum(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

function rec(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

function str(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null
}

function num(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function maybeNum(value: unknown): number | null {
  const n = num(value)
  return n === null ? null : n
}

function dateStr(value: unknown): string | null {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null
}

function asTask(value: unknown): Task | null {
  const row = rec(value)
  if (!row) return null
  const id = str(row.id)
  const title = str(row.title)
  if (!id || !title) return null
  const priority = row.priority === 'high' || row.priority === 'low' ? row.priority : 'medium'
  return {
    id,
    title,
    notes: typeof row.notes === 'string' ? row.notes : '',
    priority,
    dueDate: dateStr(row.dueDate),
    recurring: row.recurring === true,
    completed: row.completed === true,
    completedAt: typeof row.completedAt === 'string' ? row.completedAt : null,
    completedOn: dateStr(row.completedOn),
    createdAt: typeof row.createdAt === 'string' ? row.createdAt : new Date().toISOString(),
    sample: row.sample === true ? true : undefined,
  }
}

function asHabit(value: unknown): HabitLog | null {
  const row = rec(value)
  if (!row) return null
  const id = str(row.id)
  const taskId = str(row.taskId)
  const date = dateStr(row.date)
  if (!id || !taskId || !date) return null
  return { id, taskId, date, sample: row.sample === true ? true : undefined }
}

function asTx(value: unknown): Transaction | null {
  const row = rec(value)
  if (!row) return null
  const id = str(row.id)
  const amount = num(row.amount)
  const date = dateStr(row.date)
  if (!id || amount === null || amount <= 0 || !date) return null
  return {
    id,
    type: row.type === 'income' ? 'income' : 'expense',
    amount,
    categoryId: typeof row.categoryId === 'string' ? row.categoryId : 'other-expense',
    categoryName: typeof row.categoryName === 'string' ? row.categoryName : 'Other',
    date,
    note: typeof row.note === 'string' ? row.note : '',
    createdAt: typeof row.createdAt === 'string' ? row.createdAt : new Date().toISOString(),
    sample: row.sample === true ? true : undefined,
  }
}

function asCategory(value: unknown): Category | null {
  const row = rec(value)
  if (!row) return null
  const id = str(row.id)
  const name = str(row.name)
  if (!id || !name) return null
  return {
    id,
    name,
    kind: row.kind === 'income' ? 'income' : 'expense',
    custom: row.custom === true,
  }
}

function asDebt(value: unknown): Debt | null {
  const row = rec(value)
  if (!row) return null
  const id = str(row.id)
  const name = str(row.name)
  const total = num(row.total)
  const paid = num(row.paid)
  if (!id || !name || total === null || total <= 0 || paid === null || paid < 0) return null
  return {
    id,
    name,
    total,
    paid,
    note: typeof row.note === 'string' ? row.note : '',
    monthly: positiveNum(row.monthly),
    ratePct: positiveNum(row.ratePct),
    dueDay: Number.isInteger(row.dueDay) && (row.dueDay as number) >= 1 && (row.dueDay as number) <= 28 ? (row.dueDay as number) : undefined,
    createdAt: typeof row.createdAt === 'string' ? row.createdAt : new Date().toISOString(),
    sample: row.sample === true ? true : undefined,
  }
}

function asWeight(value: unknown): WeightLog | null {
  const row = rec(value)
  if (!row) return null
  const id = str(row.id)
  const date = dateStr(row.date)
  const kg = num(row.kg)
  if (!id || !date || kg === null || kg <= 0) return null
  return {
    id,
    date,
    kg,
    createdAt: typeof row.createdAt === 'string' ? row.createdAt : new Date().toISOString(),
    sample: row.sample === true ? true : undefined,
  }
}

function asMeasure(value: unknown): Measurement | null {
  const row = rec(value)
  if (!row) return null
  const id = str(row.id)
  const date = dateStr(row.date)
  if (!id || !date) return null
  return {
    id,
    date,
    waist: maybeNum(row.waist),
    chest: maybeNum(row.chest),
    hips: maybeNum(row.hips),
    arm: maybeNum(row.arm),
    thigh: maybeNum(row.thigh),
    note: typeof row.note === 'string' ? row.note : '',
    createdAt: typeof row.createdAt === 'string' ? row.createdAt : new Date().toISOString(),
    sample: row.sample === true ? true : undefined,
  }
}

function asWorkout(value: unknown): WorkoutEntry | null {
  const row = rec(value)
  if (!row) return null
  const id = str(row.id)
  const date = dateStr(row.date)
  const exerciseName = str(row.exerciseName)
  if (!id || !date || !exerciseName) return null
  const muscles = ['chest', 'back', 'legs', 'shoulders', 'core', 'full', 'cardio', 'mobility'] as const
  const muscle = muscles.find((item) => item === row.muscle) ?? 'full'
  return {
    id,
    date,
    exerciseId: typeof row.exerciseId === 'string' ? row.exerciseId : id,
    exerciseName,
    muscle,
    sets: maybeNum(row.sets),
    reps: maybeNum(row.reps),
    weightKg: maybeNum(row.weightKg),
    durationMin: maybeNum(row.durationMin),
    calories: Math.max(0, num(row.calories) ?? 0),
    note: typeof row.note === 'string' ? row.note : '',
    planId: typeof row.planId === 'string' ? row.planId : null,
    createdAt: typeof row.createdAt === 'string' ? row.createdAt : new Date().toISOString(),
    sample: row.sample === true ? true : undefined,
  }
}

function asExercise(value: unknown): Exercise | null {
  const row = rec(value)
  if (!row) return null
  const id = str(row.id)
  const name = str(row.name)
  if (!id || !name) return null
  const muscles = ['chest', 'back', 'legs', 'shoulders', 'core', 'full', 'cardio', 'mobility'] as const
  const tracks = ['reps', 'duration', 'either'] as const
  return {
    id,
    name,
    nameTa: typeof row.nameTa === 'string' ? row.nameTa : name,
    muscle: muscles.find((item) => item === row.muscle) ?? 'full',
    tip: typeof row.tip === 'string' ? row.tip : '',
    track: tracks.find((item) => item === row.track) ?? 'either',
    met: maybeNum(row.met) ?? undefined,
    kcalPerRep: maybeNum(row.kcalPerRep) ?? undefined,
    demoImage: typeof row.demoImage === 'string' && row.demoImage.trim() && row.demoImage.length < 3_000_000 ? row.demoImage.trim() : undefined,
    custom: true,
  }
}

function asSteps(value: unknown): StepLog | null {
  const row = rec(value)
  if (!row) return null
  const date = dateStr(row.date)
  const steps = num(row.steps)
  if (!date || steps === null || steps < 0) return null
  return { date, steps: Math.round(steps), sample: row.sample === true ? true : undefined }
}

function asWater(value: unknown): WaterLog | null {
  const row = rec(value)
  if (!row) return null
  const date = dateStr(row.date)
  const ml = num(row.ml)
  if (!date || ml === null || ml < 0) return null
  return { date, ml: Math.round(ml), sample: row.sample === true ? true : undefined }
}

function asMeal(value: unknown): Meal | null {
  const row = rec(value)
  if (!row) return null
  const id = str(row.id)
  const date = dateStr(row.date)
  const name = str(row.name)
  const calories = num(row.calories)
  if (!id || !date || !name || calories === null || calories < 0) return null
  const slots = ['breakfast', 'lunch', 'snacks', 'dinner'] as const
  return {
    id,
    date,
    slot: slots.find((item) => item === row.slot) ?? 'snacks',
    name,
    servings: num(row.servings) && (num(row.servings) as number) > 0 ? (num(row.servings) as number) : 1,
    calories,
    protein: Math.max(0, num(row.protein) ?? 0),
    carbs: Math.max(0, num(row.carbs) ?? 0),
    fat: Math.max(0, num(row.fat) ?? 0),
    createdAt: typeof row.createdAt === 'string' ? row.createdAt : new Date().toISOString(),
    sample: row.sample === true ? true : undefined,
  }
}

function asFood(value: unknown): Food | null {
  const row = rec(value)
  if (!row) return null
  const id = str(row.id)
  const name = str(row.name)
  const calories = num(row.calories)
  if (!id || !name || calories === null || calories < 0) return null
  return {
    id,
    name,
    nameTa: typeof row.nameTa === 'string' ? row.nameTa : name,
    serving: typeof row.serving === 'string' && row.serving ? row.serving : '1 serving',
    servingTa: typeof row.servingTa === 'string' && row.servingTa ? row.servingTa : '1',
    calories,
    protein: Math.max(0, num(row.protein) ?? 0),
    carbs: Math.max(0, num(row.carbs) ?? 0),
    fat: Math.max(0, num(row.fat) ?? 0),
    custom: true,
  }
}
