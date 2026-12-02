import type { LangKey } from './i18n'
import type { Muscle, Priority } from '../types'

export const MUSCLE_ORDER: Muscle[] = ['chest', 'back', 'shoulders', 'legs', 'core', 'full', 'cardio', 'mobility']

const MUSCLE_KEY: Record<Muscle, LangKey> = {
  chest: 'chest',
  back: 'muscleBack',
  legs: 'legs',
  shoulders: 'shoulders',
  core: 'core',
  full: 'fullBody',
  cardio: 'cardio',
  mobility: 'mobility',
}

export function muscleKey(muscle: Muscle): LangKey {
  return MUSCLE_KEY[muscle]
}

export function priorityKey(priority: Priority): LangKey {
  if (priority === 'high') return 'high'
  if (priority === 'low') return 'low'
  return 'medium'
}
