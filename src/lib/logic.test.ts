import { describe, expect, it } from 'vitest'
import { buildBackup, parseBackup } from './backup'
import { monthsToPayoff, sleepHours, tradeStats, makeLock, checkPin, normalizeExtra, englishStreak, paymentForMonths } from './extra'
import { debtSummary, estimateCalories, entryMinutes, habitStreak, monthTotals, taskInToday, workoutStreak } from './calc'
import { addDays, istHour, todayISO, weekday } from './dates'
import { EXERCISES } from './exercises'
import { inr } from './format'
import { FOODS } from './foods'
import { PLANS } from './plans'

describe('dates', () => {
  it('uses India time for today', () => {
    expect(todayISO(new Date('2026-12-02T12:00:00Z'))).toBe('2026-12-02')
    expect(todayISO(new Date('2026-12-02T20:00:00Z'))).toBe('2026-12-03')
    expect(istHour(new Date('2026-12-02T12:00:00Z'))).toBe(17)
  })

  it('adds days across month boundaries', () => {
    expect(addDays('2026-12-02', -1)).toBe('2026-12-01')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(weekday('2026-12-02')).toBe(3)
  })
})

describe('streaks', () => {
  it('keeps a habit streak alive until the day is missed', () => {
    const today = '2026-12-02'
    expect(habitStreak(today, ['2026-12-01', '2026-11-30', '2026-11-29'])).toBe(3)
    expect(habitStreak(today, ['2026-12-02', '2026-12-01'])).toBe(2)
    expect(habitStreak(today, ['2026-12-01', '2026-11-29'])).toBe(1)
    expect(habitStreak(today, [])).toBe(0)
  })

  it('counts planned rest only after the schedule starts', () => {
    const today = '2026-12-02'
    const rest = [2, 4, 6, 0]
    const workouts = [{ date: '2026-11-30' }]
    expect(workoutStreak(today, workouts, rest, '2026-11-30')).toBe(2)
    expect(workoutStreak(today, [], rest, today)).toBe(0)
    expect(workoutStreak(today, [{ date: '2026-12-01' }, { date: '2026-11-30' }], [], null)).toBe(2)
    expect(workoutStreak(today, [{ date: '2026-11-30' }], [], null)).toBe(0)
  })
})

describe('money and body math', () => {
  it('formats rupees and sums a month', () => {
    expect(inr(1200)).toMatch(/1,200/)
    expect(inr(1200)).toMatch(/₹|INR/)
    const totals = monthTotals(
      [
        { id: 'a', type: 'income', amount: 1000, categoryId: 'salary', categoryName: 'Salary', date: '2026-12-01', note: '', createdAt: '' },
        { id: 'b', type: 'expense', amount: 250, categoryId: 'food', categoryName: 'Food', date: '2026-12-02', note: '', createdAt: '' },
        { id: 'c', type: 'expense', amount: 999, categoryId: 'food', categoryName: 'Food', date: '2026-11-02', note: '', createdAt: '' },
      ],
      '2026-12',
    )
    expect(totals).toEqual({ income: 1000, expense: 250, savings: 750 })
  })

  it('estimates workout calories from reps or minutes', () => {
    expect(estimateCalories({ kcalPerRep: 0.45, sets: 3, reps: 10, durationMin: null, bodyWeightKg: 70 })).toBe(14)
    expect(estimateCalories({ met: 8.3, sets: null, reps: null, durationMin: 30, bodyWeightKg: 70 })).toBe(291)
    expect(entryMinutes({ sets: 4, reps: 10, durationMin: null })).toBe(8)
    expect(entryMinutes({ sets: null, reps: null, durationMin: 30 })).toBe(30)
  })

  it('summarises debt remaining', () => {
    expect(debtSummary([{ total: 180000, paid: 108000 }])).toMatchObject({ remaining: 72000, pct: 60 })
    expect(debtSummary([{ total: 1000, paid: 1200 }]).remaining).toBe(0)
  })

  it('places open tasks on today and hides old completed ones', () => {
    const base = {
      id: 't',
      title: 'Pay',
      notes: '',
      priority: 'high' as const,
      recurring: false,
      completed: false,
      completedAt: null,
      completedOn: null,
      createdAt: '',
    }
    expect(taskInToday({ ...base, dueDate: '2026-12-01' }, '2026-12-02')).toBe(true)
    expect(taskInToday({ ...base, dueDate: '2026-12-05' }, '2026-12-02')).toBe(false)
    expect(taskInToday({ ...base, dueDate: '2026-12-01', completed: true, completedOn: '2026-12-01' }, '2026-12-02')).toBe(false)
    expect(taskInToday({ ...base, dueDate: null, recurring: true }, '2026-12-02')).toBe(true)
  })
})

describe('catalogues', () => {
  it('plans only reference real exercises and cover the week', () => {
    const ids = new Set(EXERCISES.map((exercise) => exercise.id))
    for (const plan of PLANS) {
      expect(plan.days).toHaveLength(7)
      expect([...plan.days.map((day) => day.weekday)].sort()).toEqual([0, 1, 2, 3, 4, 5, 6])
      expect(plan.days.some((day) => day.rest)).toBe(true)
      expect(plan.days.some((day) => !day.rest && day.items.length > 0)).toBe(true)
      for (const day of plan.days) {
        if (day.rest) expect(day.items).toHaveLength(0)
        for (const item of day.items) expect(ids.has(item.exerciseId)).toBe(true)
      }
    }
  })

  it('ships the foods and movements Sathish asked for', () => {
    const names = EXERCISES.map((exercise) => exercise.name.toLowerCase())
    for (const name of ['push-ups', 'squats', 'pull-ups', 'plank', 'lunges', 'burpees', 'running', 'skipping', 'cycling', 'walking', 'yoga']) {
      expect(names).toContain(name)
    }
    expect(EXERCISES.every((exercise) => exercise.tip.length > 20)).toBe(true)
    const foodNames = FOODS.map((food) => food.name.toLowerCase())
    for (const name of ['idli', 'dosa', 'cooked rice', 'chapati', 'sambar', 'chicken curry', 'boiled egg', 'banana']) {
      expect(foodNames).toContain(name)
    }
  })
})

describe('backup', () => {
  it('rejects junk and keeps a valid file', () => {
    expect(parseBackup(null)).toBeNull()
    expect(parseBackup({ app: 'other', version: 1, data: {} })).toBeNull()
    const state = parseBackup({
      app: 'dhinam',
      version: 1,
      exportedAt: '2026-12-02T00:00:00.000Z',
      data: {
        tasks: [{ id: '1', title: 'Walk', priority: 'low', recurring: true }],
        transactions: [{ id: 'bad' }, { id: 'ok', type: 'expense', amount: 50, date: '2026-12-02', categoryName: 'Food' }],
        settings: { name: 'Sathish', lang: 'ta' },
      },
    })
    expect(state?.tasks).toHaveLength(1)
    expect(state?.transactions).toHaveLength(1)
    expect(state?.settings.lang).toBe('ta')
    expect(state?.settings.name).toBe('Sathish')
    expect(state?.categories.some((category) => category.id === 'debt-emi')).toBe(true)
  })
})

describe('new features', () => {
  it('estimates debt payoff with and without interest', () => {
    expect(monthsToPayoff(12000, 1000, 0)).toBe(12)
    expect(monthsToPayoff(50000, 5000, 12)).toBe(11)
    expect(monthsToPayoff(100000, 500, 24)).toBeNull()
    expect(paymentForMonths(12000, 12, 0)).toBe(1000)
  })

  it('summarises trades', () => {
    const mk = (pnl: number) => ({ id: String(pnl), date: '2026-12-01', instrument: 'X', side: 'buy' as const, entry: 1, exit: 2, pnl, reason: '', notes: '', createdAt: '2026-12-01T00:00:00Z' })
    const stats = tradeStats([mk(500), mk(-300), mk(200)])
    expect(stats.total).toBe(400)
    expect(stats.winRate).toBe(67)
  })

  it('counts sleep across midnight and the speaking streak', () => {
    expect(sleepHours('23:00', '06:30')).toBe(7.5)
    expect(englishStreak([{ date: '2026-12-02', spokenDone: true }, { date: '2026-12-01', spokenDone: true }] as never, '2026-12-03')).toBe(2)
  })

  it('hashes the PIN and keeps it out of backups', async () => {
    const lock = await makeLock('1234')
    expect(await checkPin(lock, '1234')).toBe(true)
    expect(await checkPin(lock, '4321')).toBe(false)
    const extra = { ...normalizeExtra({ trades: [mk()] }), lock }
    const file = buildBackup({ ...(parseBackup({ app: 'dhinam', version: 1, data: {} })!), extra })
    expect(file.data.extra.lock).toBeNull()
    const back = parseBackup(JSON.parse(JSON.stringify(file)))
    expect(back?.extra.trades).toHaveLength(1)
    expect(back?.extra.lock).toBeNull()
  })
})

function mk() {
  return { id: 't1', date: '2026-12-01', instrument: 'EURUSD', side: 'buy', entry: 1, exit: 2, pnl: 10, reason: 'r', notes: '', createdAt: '2026-12-01T00:00:00Z' }
}
