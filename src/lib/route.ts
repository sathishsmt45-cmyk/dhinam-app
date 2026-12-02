import { useEffect, useState } from 'react'

export type Tab = 'home' | 'tasks' | 'money' | 'body' | 'food' | 'settings'
export type BodyView = 'workout' | 'measure' | 'activity'
export type WorkoutView = 'today' | 'library' | 'plans'

export interface Route {
  tab: Tab
  body: BodyView
  workout: WorkoutView
}

const TABS = new Set<Tab>(['home', 'tasks', 'money', 'body', 'food', 'settings'])
const BODY = new Set<BodyView>(['workout', 'measure', 'activity'])
const WORK = new Set<WorkoutView>(['today', 'library', 'plans'])

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#/, '').split('/').filter(Boolean)
  const first = parts[0]
  const tab = first && TABS.has(first as Tab) ? (first as Tab) : 'home'
  const second = parts[1]
  const body = second && BODY.has(second as BodyView) ? (second as BodyView) : 'workout'
  const third = parts[2]
  const workout = third && WORK.has(third as WorkoutView) ? (third as WorkoutView) : 'today'
  return { tab: parts.length === 0 ? 'home' : tab, body, workout }
}

export function pathFor(tab: Tab, body: BodyView = 'workout', workout: WorkoutView = 'today'): string {
  if (tab === 'home') return '#/'
  if (tab !== 'body') return `#/${tab}`
  if (body === 'workout') return `#/body/workout/${workout}`
  return `#/body/${body}`
}

export function go(hash: string) {
  if (window.location.hash === hash) {
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    return
  }
  window.location.hash = hash
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}
