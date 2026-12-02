import { estimateCalories } from './calc'
import { weekday } from './dates'
import type { Exercise, Plan, PlanItem, WorkoutEntry } from '../types'

const rest = (weekdayNum: number): Plan['days'][number] => ({
  weekday: weekdayNum,
  rest: true,
  title: 'Rest',
  titleTa: 'ஓய்வு',
  note: '',
  items: [],
})

export const PLANS: Plan[] = [
  {
    id: 'beginner-home',
    name: 'Beginner home',
    nameTa: 'தொடக்க வீட்டுப் பயிற்சி',
    blurb: 'Three short floor sessions a week. No equipment. Rest days are part of the plan.',
    blurbTa: 'வாரத்துக்கு மூன்று குறுகிய அமர்வு. கருவி வேண்டாம். ஓய்வு நாளும் திட்டத்தின் பகுதி.',
    level: 'Beginner',
    levelTa: 'தொடக்கம்',
    days: [
      session(1, 'Full body A', 'முழு உடல் A', '', [
        item('push-ups', 3, 8),
        item('squats', 3, 10),
        hold('plank', 3, 20 / 60),
      ]),
      rest(2),
      session(3, 'Full body B', 'முழு உடல் B', '', [
        item('lunges', 3, 8),
        item('glute-bridge', 3, 12),
        item('superman', 3, 10),
        item('crunches', 3, 12),
      ]),
      rest(4),
      session(5, 'Circuit', 'சர்க்யூட்', '', [
        item('squats', 3, 12),
        item('push-ups', 3, 8),
        item('mountain-climbers', 3, 20),
        hold('plank', 3, 20 / 60),
      ]),
      rest(6),
      rest(0),
    ],
  },
  {
    id: 'three-day-split',
    name: '3-day split',
    nameTa: '3 நாள் பிரிவு',
    blurb: 'Push, pull, then legs, with a rest day between. If pull-ups are too hard, jump up and lower slowly.',
    blurbTa: 'புஷ், புல், பிறகு கால். இடையே ஓய்வு. புல்-அப் கடினம் என்றால் மெதுவாக இறங்குங்கள்.',
    level: 'Intermediate',
    levelTa: 'இடைநிலை',
    days: [
      session(1, 'Push', 'புஷ்', '', [
        item('push-ups', 4, 10),
        item('pike-push-ups', 3, 8),
        hold('plank', 3, 0.5),
        item('crunches', 3, 15),
      ]),
      rest(2),
      session(3, 'Pull', 'புல்', 'No bar? Do slow negatives, or log a backpack row as a custom exercise.', [
        item('pull-ups', 4, 5),
        item('superman', 3, 12),
        item('glute-bridge', 3, 12),
      ]),
      rest(4),
      session(5, 'Legs', 'கால்கள்', '', [
        item('squats', 4, 12),
        item('lunges', 3, 10),
        item('calf-raises', 3, 15),
        hold('plank', 3, 0.5),
      ]),
      rest(6),
      rest(0),
    ],
  },
  {
    id: 'fat-loss-cardio',
    name: 'Fat loss cardio',
    nameTa: 'கொழுப்பு குறைப்பு',
    blurb: 'Most days you move. Wednesday and Sunday are rest, so it stays something you can repeat.',
    blurbTa: 'பெரும்பாலான நாள் அசைவு. புதன் மற்றும் ஞாயிறு ஓய்வு.',
    level: 'Any level',
    levelTa: 'எல்லா நிலையும்',
    days: [
      session(1, 'Sweat circuit', 'வியர்வை சர்க்யூட்', '', [
        timed('skipping', 8),
        item('burpees', 3, 8),
        item('jumping-jacks', 3, 30),
        item('squats', 3, 15),
      ]),
      session(2, 'Brisk walk', 'வேக நடை', '', [timed('walking', 30)]),
      rest(3),
      session(4, 'Run or ride', 'ஓட்டம் அல்லது சைக்கிள்', 'Swap the run for 25 minutes of cycling if running is too much.', [
        timed('running', 20),
      ]),
      session(5, 'Finisher', 'முடிவு', '', [
        item('mountain-climbers', 4, 20),
        item('burpees', 3, 8),
        item('push-ups', 3, 10),
        hold('plank', 3, 0.5),
      ]),
      session(6, 'Long walk', 'நீண்ட நடை', '', [timed('walking', 35)]),
      rest(0),
    ],
  },
]

export function getPlan(id: string | null): Plan | undefined {
  if (!id) return undefined
  return PLANS.find((plan) => plan.id === id)
}

export function restDaysOf(plan: Plan): number[] {
  return plan.days.filter((day) => day.rest).map((day) => day.weekday)
}

export function planDay(plan: Plan, date: string) {
  return plan.days.find((day) => day.weekday === weekday(date))
}

export function formatPlanItem(item: PlanItem): string {
  if (item.sets && item.reps) return `${item.sets} × ${item.reps}`
  if (item.sets && item.durationMin) {
    const seconds = Math.round(item.durationMin * 60)
    const label = seconds < 60 ? `${seconds}s` : `${Math.round(item.durationMin)} min`
    return `${item.sets} × ${label}`
  }
  if (item.durationMin) {
    return item.durationMin < 1 ? `${Math.round(item.durationMin * 60)}s` : `${Math.round(item.durationMin)} min`
  }
  if (item.sets) return `${item.sets} sets`
  return ''
}

export function entriesFromPlan(
  plan: Plan,
  date: string,
  exercises: Exercise[],
  bodyWeightKg: number,
  existing: WorkoutEntry[],
): Omit<WorkoutEntry, 'id' | 'createdAt' | 'sample'>[] {
  const day = planDay(plan, date)
  if (!day || day.rest) return []
  const out: Omit<WorkoutEntry, 'id' | 'createdAt' | 'sample'>[] = []
  for (const item of day.items) {
    if (existing.some((entry) => entry.date === date && entry.exerciseId === item.exerciseId)) continue
    const exercise = exercises.find((candidate) => candidate.id === item.exerciseId)
    if (!exercise) continue
    const totalDuration = item.durationMin
      ? item.sets && !item.reps
        ? item.durationMin * item.sets
        : item.durationMin
      : null
    out.push({
      date,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      muscle: exercise.muscle,
      sets: item.sets ?? null,
      reps: item.reps ?? null,
      weightKg: null,
      durationMin: totalDuration,
      calories: estimateCalories({
        met: exercise.met,
        kcalPerRep: exercise.kcalPerRep,
        sets: item.sets ?? null,
        reps: item.reps ?? null,
        durationMin: totalDuration,
        bodyWeightKg,
      }),
      note: '',
      planId: plan.id,
    })
  }
  return out
}

function item(exerciseId: string, sets: number, reps: number): PlanItem {
  return { exerciseId, sets, reps }
}

function hold(exerciseId: string, sets: number, durationMin: number): PlanItem {
  return { exerciseId, sets, durationMin }
}

function timed(exerciseId: string, durationMin: number): PlanItem {
  return { exerciseId, durationMin }
}

function session(
  weekdayNum: number,
  title: string,
  titleTa: string,
  note: string,
  items: PlanItem[],
): Plan['days'][number] {
  return { weekday: weekdayNum, rest: false, title, titleTa, note, items }
}
