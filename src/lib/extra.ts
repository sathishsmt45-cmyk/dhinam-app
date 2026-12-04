import { addDays, monthKey, todayISO } from './dates'
import type { Debt, Transaction, WorkoutEntry } from '../types'

export interface Trade {
  id: string
  date: string
  instrument: string
  side: 'buy' | 'sell'
  entry: number | null
  exit: number | null
  pnl: number
  reason: string
  notes: string
  createdAt: string
}

export interface SleepLog {
  id: string
  /** Date you woke up. */
  date: string
  bed: string
  wake: string
  hours: number
}

export interface EnglishDay {
  date: string
  wordDone: boolean
  sentence: string
  spokenDone: boolean
}

export interface ReminderSettings {
  water: { on: boolean; everyHours: number }
  workout: { on: boolean; time: string }
  tasks: { on: boolean; time: string }
  debt: { on: boolean; daysBefore: number }
  english: { on: boolean; time: string }
  sleep: { on: boolean; time: string }
}

export interface Lock {
  salt: string
  hash: string
}

export interface Extra {
  /** Monthly limit per expense category id. */
  budgets: Record<string, number>
  trades: Trade[]
  sleep: SleepLog[]
  english: EnglishDay[]
  reminders: ReminderSettings
  lock: Lock | null
}

export const DEFAULT_REMINDERS: ReminderSettings = {
  water: { on: false, everyHours: 2 },
  workout: { on: false, time: '18:00' },
  tasks: { on: false, time: '09:00' },
  debt: { on: true, daysBefore: 3 },
  english: { on: false, time: '20:00' },
  sleep: { on: false, time: '22:30' },
}

export const EMPTY_EXTRA: Extra = {
  budgets: {},
  trades: [],
  sleep: [],
  english: [],
  reminders: DEFAULT_REMINDERS,
  lock: null,
}

function rec(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null
}
function s(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}
function n(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}
function date(value: unknown): string | null {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null
}
function hhmm(value: unknown, fallback: string): string {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : fallback
}
function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}
function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

/** Make anything (saved data, an imported file) into a safe Extra. */
export function normalizeExtra(raw: unknown): Extra {
  const row = rec(raw) ?? {}
  const budgets: Record<string, number> = {}
  for (const [key, value] of Object.entries(rec(row.budgets) ?? {})) {
    const amount = n(value)
    if (amount !== null && amount > 0) budgets[key] = amount
  }
  const trades: Trade[] = []
  for (const item of list(row.trades)) {
    const t = rec(item)
    const d = date(t?.date)
    const pnl = n(t?.pnl)
    if (!t || !d || pnl === null) continue
    trades.push({
      id: s(t.id) || `${d}-${trades.length}`,
      date: d,
      instrument: s(t.instrument).trim() || '—',
      side: t.side === 'sell' ? 'sell' : 'buy',
      entry: n(t.entry),
      exit: n(t.exit),
      pnl,
      reason: s(t.reason),
      notes: s(t.notes),
      createdAt: s(t.createdAt) || new Date().toISOString(),
    })
  }
  const sleep: SleepLog[] = []
  for (const item of list(row.sleep)) {
    const t = rec(item)
    const d = date(t?.date)
    const hours = n(t?.hours)
    if (!t || !d || hours === null) continue
    sleep.push({ id: s(t.id) || `${d}-${sleep.length}`, date: d, bed: hhmm(t.bed, '23:00'), wake: hhmm(t.wake, '06:00'), hours })
  }
  const english: EnglishDay[] = []
  for (const item of list(row.english)) {
    const t = rec(item)
    const d = date(t?.date)
    if (!t || !d) continue
    english.push({ date: d, wordDone: bool(t.wordDone, false), sentence: s(t.sentence), spokenDone: bool(t.spokenDone, false) })
  }
  const r = rec(row.reminders) ?? {}
  const w = rec(r.water) ?? {}
  const wo = rec(r.workout) ?? {}
  const ta = rec(r.tasks) ?? {}
  const de = rec(r.debt) ?? {}
  const en = rec(r.english) ?? {}
  const sl = rec(r.sleep) ?? {}
  const d0 = DEFAULT_REMINDERS
  const reminders: ReminderSettings = {
    water: { on: bool(w.on, d0.water.on), everyHours: Math.min(6, Math.max(1, Math.round(n(w.everyHours) ?? d0.water.everyHours))) },
    workout: { on: bool(wo.on, d0.workout.on), time: hhmm(wo.time, d0.workout.time) },
    tasks: { on: bool(ta.on, d0.tasks.on), time: hhmm(ta.time, d0.tasks.time) },
    debt: { on: bool(de.on, d0.debt.on), daysBefore: Math.min(14, Math.max(0, Math.round(n(de.daysBefore) ?? d0.debt.daysBefore))) },
    english: { on: bool(en.on, d0.english.on), time: hhmm(en.time, d0.english.time) },
    sleep: { on: bool(sl.on, d0.sleep.on), time: hhmm(sl.time, d0.sleep.time) },
  }
  const lockRow = rec(row.lock)
  const lock = lockRow && s(lockRow.salt) && s(lockRow.hash) ? { salt: s(lockRow.salt), hash: s(lockRow.hash) } : null
  return { budgets, trades, sleep, english, reminders, lock }
}

/* ---------- Budgets ---------- */

export type BudgetState = 'ok' | 'near' | 'over'

export function budgetState(spent: number, limit: number): BudgetState {
  if (limit <= 0) return 'ok'
  const ratio = spent / limit
  return ratio > 1 ? 'over' : ratio >= 0.8 ? 'near' : 'ok'
}

export function spentByCategory(transactions: Transaction[], ym: string): Record<string, number> {
  const out: Record<string, number> = {}
  for (const tx of transactions) {
    if (tx.type !== 'expense' || !tx.date.startsWith(ym)) continue
    out[tx.categoryId] = (out[tx.categoryId] ?? 0) + tx.amount
  }
  return out
}

/* ---------- Debt payoff ---------- */

export function monthsToPayoff(remaining: number, monthly: number, ratePct: number): number | null {
  if (remaining <= 0) return 0
  if (monthly <= 0) return null
  const i = ratePct / 1200
  if (i <= 0) return Math.ceil(remaining / monthly)
  if (monthly <= remaining * i) return null
  return Math.ceil(-Math.log(1 - (remaining * i) / monthly) / Math.log(1 + i))
}

/** Monthly amount that clears `remaining` in `months` months. */
export function paymentForMonths(remaining: number, months: number, ratePct: number): number {
  if (remaining <= 0 || months <= 0) return 0
  const i = ratePct / 1200
  if (i <= 0) return Math.ceil(remaining / months)
  return Math.ceil((remaining * i) / (1 - Math.pow(1 + i, -months)))
}

export function addMonthsISO(iso: string, months: number): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number]
  const total = y * 12 + (m - 1) + months
  const ny = Math.floor(total / 12)
  const nm = (total % 12) + 1
  const last = new Date(Date.UTC(ny, nm, 0)).getUTCDate()
  return `${ny}-${String(nm).padStart(2, '0')}-${String(Math.min(d, last)).padStart(2, '0')}`
}

export function totalInterest(remaining: number, monthly: number, months: number): number {
  return Math.max(0, Math.round(monthly * months - remaining))
}

function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000)
}

/** Next due date on or after today for a "day of month" (1–28), plus the days left. */
export function nextDue(dueDay: number, today: string): { date: string; days: number } {
  const [y, m, d] = today.split('-').map(Number) as [number, number, number]
  const thisMonth = `${y}-${String(m).padStart(2, '0')}-${String(dueDay).padStart(2, '0')}`
  const date = d <= dueDay ? thisMonth : addMonthsISO(thisMonth, 1)
  return { date, days: daysBetween(today, date) }
}

export function debtsDueSoon(debts: Debt[], today: string, within: number) {
  return debts
    .filter((debt) => debt.dueDay && debt.total - debt.paid > 0)
    .map((debt) => ({ debt, ...nextDue(debt.dueDay!, today) }))
    .filter((row) => row.days <= within)
    .sort((a, b) => a.days - b.days)
}

/* ---------- Trading ---------- */

export function tradeStats(trades: Trade[]) {
  const wins = trades.filter((t) => t.pnl > 0)
  const losses = trades.filter((t) => t.pnl < 0)
  const total = trades.reduce((sum, t) => sum + t.pnl, 0)
  const grossWin = wins.reduce((sum, t) => sum + t.pnl, 0)
  const grossLoss = Math.abs(losses.reduce((sum, t) => sum + t.pnl, 0))
  return {
    count: trades.length,
    wins: wins.length,
    losses: losses.length,
    winRate: trades.length ? Math.round((wins.length / trades.length) * 100) : 0,
    total,
    avgWin: wins.length ? grossWin / wins.length : 0,
    avgLoss: losses.length ? grossLoss / losses.length : 0,
    best: trades.length ? Math.max(...trades.map((t) => t.pnl)) : 0,
    worst: trades.length ? Math.min(...trades.map((t) => t.pnl)) : 0,
    profitFactor: grossLoss > 0 ? grossWin / grossLoss : null,
  }
}

export function equityCurve(trades: Trade[]) {
  const sorted = [...trades].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt))
  let sum = 0
  return sorted.map((t, index) => {
    sum += t.pnl
    return { n: index + 1, date: t.date, total: Math.round(sum * 100) / 100 }
  })
}

/* ---------- Sleep ---------- */

export function sleepHours(bed: string, wake: string): number {
  const [bh, bm] = bed.split(':').map(Number) as [number, number]
  const [wh, wm] = wake.split(':').map(Number) as [number, number]
  let minutes = wh * 60 + wm - (bh * 60 + bm)
  if (minutes <= 0) minutes += 24 * 60
  return Math.round((minutes / 60) * 10) / 10
}

export const SLEEP_GOAL_HOURS = 8

/* ---------- Streaks ---------- */

export function englishStreak(days: EnglishDay[], today: string): number {
  const done = new Set(days.filter((d) => d.spokenDone).map((d) => d.date))
  let cursor = done.has(today) ? today : addDays(today, -1)
  let streak = 0
  while (done.has(cursor)) {
    streak += 1
    cursor = addDays(cursor, -1)
  }
  return streak
}

/* ---------- Weekly report ---------- */

export function weekRange(endISO: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(endISO, i - 6))
}

export function workoutMinutes(entries: WorkoutEntry[]): number {
  return entries.reduce((sum, e) => sum + (e.durationMin ?? (e.sets && e.reps ? e.sets * e.reps * 0.1 : 0)), 0)
}

/* ---------- PIN ---------- */

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 120_000, hash: 'SHA-256' }, key, 256)
  return toHex(bits)
}

export function newSalt(): string {
  return toHex(crypto.getRandomValues(new Uint8Array(16)).buffer)
}

export async function makeLock(pin: string): Promise<Lock> {
  const salt = newSalt()
  return { salt, hash: await hashPin(pin, salt) }
}

export async function checkPin(lock: Lock, pin: string): Promise<boolean> {
  return (await hashPin(pin, lock.salt)) === lock.hash
}

export function currentMonth(): string {
  return monthKey(todayISO())
}
