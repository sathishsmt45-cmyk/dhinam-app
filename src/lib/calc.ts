import { addDays, lastDays, shiftMonth, weekday } from './dates'
import type { Meal, Task, Transaction, WorkoutEntry } from '../types'

export function habitStreak(today: string, dates: string[]): number {
  const set = new Set(dates)
  let cursor = set.has(today) ? today : addDays(today, -1)
  let count = 0
  for (let i = 0; i < 366; i += 1) {
    if (!set.has(cursor)) break
    count += 1
    cursor = addDays(cursor, -1)
  }
  return count
}

export function hasWorkout(date: string, workouts: Pick<WorkoutEntry, 'date'>[]): boolean {
  return workouts.some((entry) => entry.date === date)
}

export function dayKept(
  date: string,
  workouts: Pick<WorkoutEntry, 'date'>[],
  restDays: number[],
  scheduleFrom: string | null,
): boolean {
  if (hasWorkout(date, workouts)) return true
  if (!scheduleFrom || date < scheduleFrom) return false
  if (restDays.length === 0 || restDays.length >= 7) return false
  return restDays.includes(weekday(date))
}

export function workoutStreak(
  today: string,
  workouts: Pick<WorkoutEntry, 'date'>[],
  restDays: number[],
  scheduleFrom: string | null,
): number {
  let cursor = dayKept(today, workouts, restDays, scheduleFrom) ? today : addDays(today, -1)
  let count = 0
  for (let i = 0; i < 400; i += 1) {
    if (!dayKept(cursor, workouts, restDays, scheduleFrom)) break
    count += 1
    cursor = addDays(cursor, -1)
  }
  return count
}

export function estimateCalories(input: {
  met?: number
  kcalPerRep?: number
  sets: number | null
  reps: number | null
  durationMin: number | null
  bodyWeightKg: number
}): number {
  const bw = input.bodyWeightKg > 0 ? input.bodyWeightKg : 70
  const sets = input.sets && input.sets > 0 ? input.sets : null
  const reps = input.reps && input.reps > 0 ? input.reps : null
  const minutes = input.durationMin && input.durationMin > 0 ? input.durationMin : null
  if (sets && reps && input.kcalPerRep) {
    return Math.max(0, Math.round(sets * reps * input.kcalPerRep * (bw / 70)))
  }
  if (minutes && input.met) {
    return Math.max(0, Math.round(input.met * bw * (minutes / 60)))
  }
  if (minutes && input.kcalPerRep) {
    return Math.max(0, Math.round(input.kcalPerRep * minutes * (bw / 70)))
  }
  return 0
}

/** Logged duration, or 2 minutes per set when only reps were recorded. */
export function entryMinutes(entry: Pick<WorkoutEntry, 'sets' | 'reps' | 'durationMin'>): number {
  if (entry.durationMin && entry.durationMin > 0) return entry.durationMin
  if (entry.sets && entry.sets > 0) return entry.sets * 2
  if (entry.reps && entry.reps > 0) return 5
  return 0
}

export function workoutWeek(today: string, workouts: WorkoutEntry[]) {
  return lastDays(today, 7).map((date) => {
    const rows = workouts.filter((entry) => entry.date === date)
    return {
      date,
      minutes: Math.round(rows.reduce((sum, entry) => sum + entryMinutes(entry), 0)),
      sessions: rows.length > 0 ? 1 : 0,
      calories: rows.reduce((sum, entry) => sum + entry.calories, 0),
    }
  })
}

export function monthTotals(transactions: Transaction[], ym: string) {
  let income = 0
  let expense = 0
  for (const tx of transactions) {
    if (!tx.date.startsWith(ym)) continue
    if (tx.type === 'income') income += tx.amount
    else expense += tx.amount
  }
  return { income, expense, savings: income - expense }
}

export function monthSeries(currentYm: string, transactions: Transaction[], count = 6) {
  return Array.from({ length: count }, (_, index) => {
    const ym = shiftMonth(currentYm, index - (count - 1))
    const totals = monthTotals(transactions, ym)
    return { ym, ...totals }
  })
}

export function expenseByCategory(transactions: Transaction[], ym: string) {
  const map = new Map<string, number>()
  for (const tx of transactions) {
    if (tx.type !== 'expense' || !tx.date.startsWith(ym)) continue
    map.set(tx.categoryName, (map.get(tx.categoryName) ?? 0) + tx.amount)
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

export function debtSummary(debts: { total: number; paid: number }[]) {
  const total = debts.reduce((sum, debt) => sum + debt.total, 0)
  const paid = debts.reduce((sum, debt) => sum + Math.max(0, debt.paid), 0)
  const remaining = debts.reduce((sum, debt) => sum + Math.max(debt.total - debt.paid, 0), 0)
  const pct = total > 0 ? Math.min(100, Math.round((Math.min(paid, total) / total) * 100)) : 0
  return { total, paid, remaining, pct }
}

export function sumMeals(meals: Meal[]) {
  return meals.reduce(
    (sum, meal) => ({
      calories: sum.calories + meal.calories,
      protein: sum.protein + meal.protein,
      carbs: sum.carbs + meal.carbs,
      fat: sum.fat + meal.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  )
}

export function calorieWeek(today: string, meals: Meal[]) {
  return lastDays(today, 7).map((date) => ({
    date,
    calories: Math.round(meals.filter((meal) => meal.date === date).reduce((sum, meal) => sum + meal.calories, 0)),
  }))
}

export function taskInToday(task: Task, today: string): boolean {
  if (task.recurring) return true
  if (task.completed) return task.completedOn === today
  if (!task.dueDate) return true
  return task.dueDate <= today
}

export function latestWeight(weights: { date: string; kg: number }[]) {
  if (weights.length === 0) return null
  return [...weights].sort((a, b) => a.date.localeCompare(b.date)).at(-1) ?? null
}

export function weightDelta(weights: { date: string; kg: number }[]) {
  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date))
  const latest = sorted.at(-1)
  if (!latest) return { latest: null, delta: null }
  const target = addDays(latest.date, -7)
  const prior = [...sorted].reverse().find((entry) => entry.date < latest.date && entry.date <= target)
    ?? sorted.filter((entry) => entry.date < latest.date).at(-1)
  return { latest: latest.kg, delta: prior ? Math.round((latest.kg - prior.kg) * 10) / 10 : null }
}
