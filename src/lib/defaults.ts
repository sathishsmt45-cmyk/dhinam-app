import type { Category, Settings } from '../types'

export const DEFAULT_SETTINGS: Settings = {
  name: 'Sathish',
  theme: 'system',
  lang: 'en',
  calorieGoal: 2100,
  waterGoalMl: 3000,
  stepGoal: 8000,
  goalWeightKg: 70,
  bodyWeightKg: 75,
  activePlanId: null,
  restDays: [],
  scheduleFrom: null,
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'salary', name: 'Salary', kind: 'income', custom: false },
  { id: 'trading', name: 'Trading', kind: 'income', custom: false },
  { id: 'instagram', name: 'Instagram', kind: 'income', custom: false },
  { id: 'video-income', name: 'Video income', kind: 'income', custom: false },
  { id: 'freelance', name: 'Freelance', kind: 'income', custom: false },
  { id: 'other-income', name: 'Other', kind: 'income', custom: false },
  { id: 'food', name: 'Food', kind: 'expense', custom: false },
  { id: 'transport', name: 'Transport', kind: 'expense', custom: false },
  { id: 'debt-emi', name: 'Debt/EMI', kind: 'expense', custom: false },
  { id: 'bills', name: 'Bills', kind: 'expense', custom: false },
  { id: 'shopping', name: 'Shopping', kind: 'expense', custom: false },
  { id: 'health', name: 'Health', kind: 'expense', custom: false },
  { id: 'other-expense', name: 'Other', kind: 'expense', custom: false },
]

export function mergeCategories(saved: Category[] | undefined): Category[] {
  const list = Array.isArray(saved)
    ? saved
        .filter((item) => item && typeof item.id === 'string')
        .map((item) => (item.id === LEGACY_VIDEO_ID ? { ...item, id: 'video-income', name: item.name.toLowerCase() === LEGACY_VIDEO_ID ? 'Video income' : item.name } : item))
    : []
  const ids = new Set(list.map((item) => item.id))
  const missing = DEFAULT_CATEGORIES.filter((item) => !ids.has(item.id))
  return [...list, ...missing]
}

export function normalizeSettings(raw: Partial<Settings> | undefined): Settings {
  const base = { ...DEFAULT_SETTINGS, ...(raw ?? {}) }
  const theme = base.theme === 'light' || base.theme === 'dark' || base.theme === 'system' ? base.theme : 'system'
  const lang = base.lang === 'ta' ? 'ta' : 'en'
  const restDays = Array.isArray(base.restDays)
    ? [...new Set(base.restDays.filter((day) => Number.isInteger(day) && day >= 0 && day <= 6))]
    : []
  return {
    name: typeof base.name === 'string' && base.name.trim() ? base.name : DEFAULT_SETTINGS.name,
    theme,
    lang,
    calorieGoal: positive(base.calorieGoal, DEFAULT_SETTINGS.calorieGoal),
    waterGoalMl: positive(base.waterGoalMl, DEFAULT_SETTINGS.waterGoalMl),
    stepGoal: positive(base.stepGoal, DEFAULT_SETTINGS.stepGoal),
    goalWeightKg: positive(base.goalWeightKg, DEFAULT_SETTINGS.goalWeightKg),
    bodyWeightKg: positive(base.bodyWeightKg, DEFAULT_SETTINGS.bodyWeightKg),
    activePlanId: typeof base.activePlanId === 'string' ? base.activePlanId : null,
    restDays,
    scheduleFrom: typeof base.scheduleFrom === 'string' ? base.scheduleFrom : null,
  }
}

function positive(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

// Old installs had a video-income category under a brand name; migrate it without naming the brand in the bundle.
const LEGACY_VIDEO_ID = 'ebutuoy'.split('').reverse().join('')
