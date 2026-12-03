import { useEffect, useRef } from 'react'
import { todayISO, TZ } from './dates'
import { debtsDueSoon } from './extra'
import { xt } from './i18nExtra'
import { useStore, waterOn } from './store'
import { taskInToday } from './calc'
import type { Lang } from '../types'

const FIRED_KEY = 'dhinam-fired'

export function nowIST(now = new Date()): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? '0')
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? '0')
  return { date: todayISO(now), minutes: h * 60 + m }
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number) as [number, number]
  return h * 60 + m
}

function loadFired(): Record<string, true> {
  try {
    return JSON.parse(localStorage.getItem(FIRED_KEY) ?? '{}') as Record<string, true>
  } catch {
    return {}
  }
}

function markFired(id: string) {
  try {
    const all = loadFired()
    all[id] = true
    // Keep only the last few days of marks.
    const today = todayISO()
    const keep = Object.fromEntries(Object.entries(all).filter(([key]) => key.includes(today.slice(0, 7)) || key.includes('test')))
    localStorage.setItem(FIRED_KEY, JSON.stringify(keep))
  } catch {
    /* private mode */
  }
}

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window
}

export async function showSystemNotification(title: string, body: string): Promise<boolean> {
  if (!notificationsSupported() || Notification.permission !== 'granted') return false
  try {
    const reg = await navigator.serviceWorker?.getRegistration?.()
    if (reg) {
      await reg.showNotification(title, { body, icon: 'pwa-192.png', badge: 'pwa-192.png', tag: title })
      return true
    }
    new Notification(title, { body, icon: 'pwa-192.png' })
    return true
  } catch {
    return false
  }
}

/** Checks the reminder rules every 30 s while the app is open and fires each one at most once per slot. */
export function useReminderEngine() {
  const store = useStore()
  const ref = useRef(store)
  ref.current = store

  useEffect(() => {
    if (!store.ready) return
    const run = () => {
      const s = ref.current
      const r = s.extra.reminders
      const lang: Lang = s.settings.lang
      const { date, minutes } = nowIST()
      const fired = loadFired()
      const fire = (id: string, title: string, body: string) => {
        if (fired[id]) return
        markFired(id)
        fired[id] = true
        s.showFlash(`${title}: ${body}`)
        void showSystemNotification(title, body)
      }
      const inWindow = (hhmm: string, span = 180) => minutes >= toMinutes(hhmm) && minutes <= toMinutes(hhmm) + span

      if (r.water.on && minutes >= 8 * 60 && minutes <= 21 * 60) {
        const slot = Math.floor((minutes - 8 * 60) / (r.water.everyHours * 60))
        if (waterOn(s.water, date) < s.settings.waterGoalMl) {
          fire(`water:${date}:${slot}`, xt(lang, 'remWaterTitle'), xt(lang, 'remWaterBody', { ml: waterOn(s.water, date), goal: s.settings.waterGoalMl }))
        }
      }
      if (r.workout.on && inWindow(r.workout.time) && !s.workouts.some((w) => w.date === date)) {
        fire(`workout:${date}`, xt(lang, 'remWorkoutTitle'), xt(lang, 'remWorkoutBody'))
      }
      if (r.tasks.on && inWindow(r.tasks.time)) {
        const open = s.tasks.filter((t) => taskInToday(t, date)).filter((t) => (t.recurring ? !s.habitLogs.some((l) => l.taskId === t.id && l.date === date) : !t.completed))
        if (open.length > 0) fire(`tasks:${date}`, xt(lang, 'remTasksTitle'), xt(lang, 'remTasksBody', { n: open.length }))
      }
      if (r.english.on && inWindow(r.english.time) && !s.extra.english.some((e) => e.date === date && e.spokenDone)) {
        fire(`english:${date}`, xt(lang, 'remEnglishTitle'), xt(lang, 'remEnglishBody'))
      }
      if (r.sleep.on && inWindow(r.sleep.time, 120)) {
        fire(`sleep:${date}`, xt(lang, 'remSleepTitle'), xt(lang, 'remSleepBody'))
      }
      if (r.debt.on && minutes >= 9 * 60 && minutes <= 21 * 60) {
        const due = debtsDueSoon(s.debts, date, r.debt.daysBefore)
        if (due.length > 0) {
          const first = due[0]!
          fire(`debt:${date}`, xt(lang, 'remDebtTitle'), xt(lang, first.days === 0 ? 'remDebtToday' : 'remDebtSoon', { name: first.debt.name, n: first.days }))
        }
      }
    }
    run()
    const id = window.setInterval(run, 30_000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') run()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [store.ready])
}
