import type { Lang } from '../types'
import { addDays } from './dates'

export function inr(amount: number): string {
  const abs = Math.abs(amount)
  const digits = Math.round(abs * 100) % 100 === 0 ? 0 : 2
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount)
}

export function formatDuration(min: number): string {
  if (min < 1) return `${Math.round(min * 60)}s`
  const rounded = Math.round(min * 10) / 10
  if (Number.isInteger(rounded)) return `${rounded} min`
  return `${rounded} min`
}

export function formatSet(entry: {
  sets: number | null
  reps: number | null
  weightKg: number | null
  durationMin: number | null
}): string {
  const parts: string[] = []
  if (entry.sets && entry.reps) parts.push(`${entry.sets} × ${entry.reps}`)
  else if (entry.reps) parts.push(`${entry.reps} reps`)
  else if (entry.sets && entry.durationMin) parts.push(`${entry.sets} sets · ${formatDuration(entry.durationMin)}`)
  else if (entry.sets) parts.push(`${entry.sets} sets`)
  if (!entry.reps && entry.durationMin && !(entry.sets && entry.durationMin)) {
    parts.push(formatDuration(entry.durationMin))
  }
  if (entry.weightKg) parts.push(`@ ${trimNum(entry.weightKg)} kg`)
  return parts.join(' ') || 'Logged'
}

export function trimNum(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10)
}

export function formatDay(iso: string, lang: Lang): string {
  return formatUtc(iso, lang, { day: 'numeric', month: 'short' })
}

export function formatFull(iso: string, lang: Lang): string {
  return formatUtc(iso, lang, { weekday: 'short', day: 'numeric', month: 'short' })
}

export function formatMonth(ym: string, lang: Lang): string {
  const [y, m] = ym.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, 1))
  return new Intl.DateTimeFormat(lang === 'ta' ? 'ta-IN' : 'en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt)
}

export function shortMonth(ym: string, lang: Lang): string {
  const [y, m] = ym.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, 1))
  return new Intl.DateTimeFormat(lang === 'ta' ? 'ta-IN' : 'en-GB', {
    month: 'short',
    timeZone: 'UTC',
  }).format(dt)
}

export function shortWeekday(iso: string, lang: Lang): string {
  return formatUtc(iso, lang, { weekday: 'short' })
}

export function waterText(ml: number): string {
  if (ml >= 1000) {
    const litres = ml / 1000
    return `${Number.isInteger(litres) ? litres.toFixed(0) : litres.toFixed(1)} L`
  }
  return `${Math.round(ml)} ml`
}

export function relativeDay(iso: string, today: string, lang: Lang, labels: { today: string; yesterday: string }): string {
  if (iso === today) return labels.today
  if (iso === addDays(today, -1)) return labels.yesterday
  return formatFull(iso, lang)
}

function formatUtc(iso: string, lang: Lang, options: Intl.DateTimeFormatOptions): string {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return new Intl.DateTimeFormat(lang === 'ta' ? 'ta-IN' : 'en-GB', { ...options, timeZone: 'UTC' }).format(dt)
}
