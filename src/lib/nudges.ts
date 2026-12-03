import { taskInToday } from './calc'
import { monthKey } from './dates'
import { budgetState, debtsDueSoon, spentByCategory } from './extra'
import { nowIST } from './reminders'
import { waterOn } from './store'
import type { AppState } from '../types'

export interface Nudge {
  id: string
  key: 'nudgeDebt' | 'nudgeDebtToday' | 'nudgeBudget' | 'nudgeWater' | 'nudgeWorkout' | 'nudgeEnglish' | 'nudgeTasks'
  vars: Record<string, string | number>
  href: string
}

/** In-app reminders shown on Home. They work even when system notifications are off. */
export function buildNudges(state: AppState): Nudge[] {
  const { date, minutes } = nowIST()
  const out: Nudge[] = []
  for (const row of debtsDueSoon(state.debts, date, state.extra.reminders.debt.daysBefore)) {
    out.push({ id: `debt-${row.debt.id}`, key: row.days === 0 ? 'nudgeDebtToday' : 'nudgeDebt', vars: { name: row.debt.name, n: row.days }, href: '#/money' })
  }
  const spent = spentByCategory(state.transactions, monthKey(date))
  for (const cat of state.categories) {
    const limit = state.extra.budgets[cat.id]
    if (limit && budgetState(spent[cat.id] ?? 0, limit) !== 'ok') {
      out.push({ id: `budget-${cat.id}`, key: 'nudgeBudget', vars: { name: cat.name, pct: Math.round(((spent[cat.id] ?? 0) / limit) * 100) }, href: '#/money' })
    }
  }
  const water = waterOn(state.water, date)
  if (minutes >= 14 * 60 && water < state.settings.waterGoalMl * 0.5) {
    out.push({ id: 'water', key: 'nudgeWater', vars: { ml: water, goal: state.settings.waterGoalMl }, href: '#/body/activity' })
  }
  if (minutes >= 17 * 60 && !state.workouts.some((w) => w.date === date)) {
    out.push({ id: 'workout', key: 'nudgeWorkout', vars: {}, href: '#/body/workout/today' })
  }
  if (minutes >= 19 * 60 && !state.extra.english.some((e) => e.date === date && e.spokenDone)) {
    out.push({ id: 'english', key: 'nudgeEnglish', vars: {}, href: '#/more/english' })
  }
  const open = state.tasks
    .filter((t) => taskInToday(t, date))
    .filter((t) => (t.recurring ? !state.habitLogs.some((l) => l.taskId === t.id && l.date === date) : !t.completed)).length
  if (minutes >= 12 * 60 && open > 0) out.push({ id: 'tasks', key: 'nudgeTasks', vars: { n: open }, href: '#/tasks' })
  return out
}
