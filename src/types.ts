import type { Extra } from './lib/extra'
export type Priority = 'low' | 'medium' | 'high'
export type TxType = 'income' | 'expense'
export type MealSlot = 'breakfast' | 'lunch' | 'snacks' | 'dinner'
export type Muscle = 'chest' | 'back' | 'legs' | 'shoulders' | 'core' | 'full' | 'cardio' | 'mobility'
export type Track = 'reps' | 'duration' | 'either'
export type ThemeMode = 'light' | 'dark' | 'system'
export type Lang = 'en' | 'ta'

export interface Task {
  id: string
  title: string
  notes: string
  priority: Priority
  dueDate: string | null
  recurring: boolean
  completed: boolean
  completedAt: string | null
  completedOn: string | null
  createdAt: string
  sample?: boolean
}

export interface HabitLog {
  id: string
  taskId: string
  date: string
  sample?: boolean
}

export interface Category {
  id: string
  name: string
  kind: TxType
  custom: boolean
}

export interface Transaction {
  id: string
  type: TxType
  amount: number
  categoryId: string
  categoryName: string
  date: string
  note: string
  createdAt: string
  sample?: boolean
}

export interface Debt {
  id: string
  name: string
  total: number
  paid: number
  note: string
  /** Planned monthly payment (EMI). */
  monthly?: number
  /** Yearly interest rate in percent. */
  ratePct?: number
  /** Day of the month (1-28) the payment is due. */
  dueDay?: number
  createdAt: string
  sample?: boolean
}

export interface WeightLog {
  id: string
  date: string
  kg: number
  createdAt: string
  sample?: boolean
}

export interface Measurement {
  id: string
  date: string
  waist: number | null
  chest: number | null
  hips: number | null
  arm: number | null
  thigh: number | null
  note: string
  createdAt: string
  sample?: boolean
}

export interface Exercise {
  id: string
  name: string
  nameTa: string
  muscle: Muscle
  tip: string
  track: Track
  met?: number
  kcalPerRep?: number
  /** Custom exercises only: demo picture or GIF, as a data URL (uploaded) or an image link. */
  demoImage?: string
  custom: boolean
}

export interface WorkoutEntry {
  id: string
  date: string
  exerciseId: string
  exerciseName: string
  muscle: Muscle
  sets: number | null
  reps: number | null
  weightKg: number | null
  durationMin: number | null
  calories: number
  note: string
  planId: string | null
  createdAt: string
  sample?: boolean
}

export interface StepLog {
  date: string
  steps: number
  sample?: boolean
}

export interface WaterLog {
  date: string
  ml: number
  sample?: boolean
}

export interface Food {
  id: string
  name: string
  nameTa: string
  serving: string
  servingTa: string
  calories: number
  protein: number
  carbs: number
  fat: number
  custom: boolean
}

export interface Meal {
  id: string
  date: string
  slot: MealSlot
  name: string
  servings: number
  calories: number
  protein: number
  carbs: number
  fat: number
  createdAt: string
  sample?: boolean
}

export interface Settings {
  name: string
  theme: ThemeMode
  lang: Lang
  calorieGoal: number
  waterGoalMl: number
  stepGoal: number
  goalWeightKg: number
  bodyWeightKg: number
  activePlanId: string | null
  restDays: number[]
  /** Rest days count toward the workout streak only on or after this date. */
  scheduleFrom: string | null
}

export interface PlanItem {
  exerciseId: string
  sets?: number
  reps?: number
  /** Minutes per set when sets is set and reps is not, otherwise total minutes. */
  durationMin?: number
}

export interface PlanDay {
  weekday: number
  rest: boolean
  title: string
  titleTa: string
  note: string
  items: PlanItem[]
}

export interface Plan {
  id: string
  name: string
  nameTa: string
  blurb: string
  blurbTa: string
  level: string
  levelTa: string
  days: PlanDay[]
}

export interface AppState {
  tasks: Task[]
  habitLogs: HabitLog[]
  transactions: Transaction[]
  categories: Category[]
  debts: Debt[]
  weights: WeightLog[]
  measurements: Measurement[]
  workouts: WorkoutEntry[]
  customExercises: Exercise[]
  steps: StepLog[]
  water: WaterLog[]
  meals: Meal[]
  customFoods: Food[]
  settings: Settings
  extra: Extra
}

export interface BackupFile {
  app: 'dhinam'
  version: 1
  exportedAt: string
  data: AppState
}
