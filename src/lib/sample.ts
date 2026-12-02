import { estimateCalories } from './calc'
import { addDays, monthKey, shiftMonth } from './dates'
import { exerciseById, EXERCISES } from './exercises'
import type { AppState, HabitLog, Meal, StepLog, Task, Transaction, WaterLog, WeightLog, WorkoutEntry } from '../types'

type SampleData = Pick<
  AppState,
  'tasks' | 'habitLogs' | 'transactions' | 'debts' | 'weights' | 'measurements' | 'workouts' | 'steps' | 'water' | 'meals'
>

export function buildSample(today: string): SampleData {
  const stamp = (daysAgo: number, hour = 8) => `${addDays(today, -daysAgo)}T${String(hour).padStart(2, '0')}:00:00.000Z`
  const onMonth = (day: number) => {
    const iso = `${monthKey(today)}-${String(day).padStart(2, '0')}`
    return iso <= today ? iso : today
  }
  const lastMonth = shiftMonth(monthKey(today), -1)

  const tasks: Task[] = [
    {
      id: 'sample-task-bill',
      title: 'Pay electricity bill',
      notes: 'Due before the late fee.',
      priority: 'high',
      dueDate: today,
      recurring: false,
      completed: false,
      completedAt: null,
      completedOn: null,
      createdAt: stamp(2),
      sample: true,
    },
    {
      id: 'sample-task-lic',
      title: 'Call LIC about the policy',
      notes: '',
      priority: 'low',
      dueDate: addDays(today, -1),
      recurring: false,
      completed: false,
      completedAt: null,
      completedOn: null,
      createdAt: stamp(4),
      sample: true,
    },
    {
      id: 'sample-task-trade',
      title: 'Review trading journal',
      notes: 'Only after the EMI is recorded.',
      priority: 'medium',
      dueDate: addDays(today, 2),
      recurring: false,
      completed: false,
      completedAt: null,
      completedOn: null,
      createdAt: stamp(1),
      sample: true,
    },
    {
      id: 'sample-task-walk',
      title: 'Morning walk',
      notes: '20 minutes around the block.',
      priority: 'medium',
      dueDate: null,
      recurring: true,
      completed: false,
      completedAt: null,
      completedOn: null,
      createdAt: stamp(10),
      sample: true,
    },
    {
      id: 'sample-task-done',
      title: 'File last month’s bills',
      notes: '',
      priority: 'medium',
      dueDate: addDays(today, -2),
      recurring: false,
      completed: true,
      completedAt: stamp(1, 12),
      completedOn: addDays(today, -1),
      createdAt: stamp(6),
      sample: true,
    },
  ]

  const habitLogs: HabitLog[] = [1, 2, 3, 4].map((daysAgo) => ({
    id: `sample-habit-${daysAgo}`,
    taskId: 'sample-task-walk',
    date: addDays(today, -daysAgo),
    sample: true,
  }))

  const transactions: Transaction[] = [
    tx('sample-tx-salary', 'income', 52000, 'salary', 'Salary', onMonth(1), 'Monthly salary', 1),
    tx('sample-tx-trade', 'income', 2500, 'trading', 'Trading', onMonth(Math.min(12, Number(today.slice(8)))), 'Small cash-out', 2),
    tx('sample-tx-emi', 'expense', 8000, 'debt-emi', 'Debt/EMI', onMonth(3), 'Personal loan EMI', 3),
    tx('sample-tx-food', 'expense', 640, 'food', 'Food', addDays(today, -2), 'Groceries', 4),
    tx('sample-tx-bus', 'expense', 180, 'transport', 'Transport', addDays(today, -1), 'Metro and auto', 5),
    tx('sample-tx-today', 'expense', 45, 'transport', 'Transport', today, 'Tea and bus', 6),
    tx('sample-tx-old-salary', 'income', 52000, 'salary', 'Salary', `${lastMonth}-01`, 'Monthly salary', 7),
    tx('sample-tx-old-food', 'expense', 4200, 'food', 'Food', `${lastMonth}-15`, 'Eating out and groceries', 8),
    tx('sample-tx-old-bills', 'expense', 3500, 'bills', 'Bills', `${lastMonth}-08`, 'Phone and power', 9),
    tx('sample-tx-old-emi', 'expense', 8000, 'debt-emi', 'Debt/EMI', `${lastMonth}-03`, 'Personal loan EMI', 10),
  ]

  const weights: WeightLog[] = [42, 35, 28, 21, 14, 7, 1].map((daysAgo, index) => ({
    id: `sample-weight-${daysAgo}`,
    date: addDays(today, -daysAgo),
    kg: [78.4, 77.6, 77.1, 76.4, 75.8, 75.2, 74.8][index] ?? 75,
    createdAt: stamp(daysAgo, 7),
    sample: true,
  }))

  const workouts: WorkoutEntry[] = [
    workout('sample-work-1', addDays(today, -1), 'push-ups', 3, 10, null, null, 75),
    workout('sample-work-2', addDays(today, -1), 'squats', 3, 12, null, null, 75),
    workout('sample-work-3', addDays(today, -3), 'walking', null, null, null, 30, 75),
    workout('sample-work-4', addDays(today, -6), 'yoga', null, null, null, 20, 75),
  ]

  const meals: Meal[] = [
    meal('sample-meal-1', today, 'breakfast', 'Idli', 2, 80, 4, 16, 0.6),
    meal('sample-meal-2', today, 'lunch', 'Rice and sambar', 1, 316, 9, 59, 3.4),
    meal('sample-meal-3', today, 'snacks', 'Banana', 1, 105, 1.3, 27, 0.4),
    meal('sample-meal-4', addDays(today, -1), 'breakfast', 'Dosa', 2, 240, 6, 36, 8),
    meal('sample-meal-5', addDays(today, -1), 'dinner', 'Chapati and dal', 1, 310, 15, 52, 5),
    meal('sample-meal-6', addDays(today, -2), 'lunch', 'Chicken curry and rice', 1, 446, 26, 51, 14.4),
    meal('sample-meal-7', addDays(today, -3), 'dinner', 'Curd rice', 1, 220, 6, 36, 6),
  ]

  const steps: StepLog[] = [0, 1, 2, 3, 4].map((daysAgo) => ({
    date: addDays(today, -daysAgo),
    steps: [5400, 8200, 6100, 3000, 9100][daysAgo] ?? 5000,
    sample: true,
  }))

  const water: WaterLog[] = [0, 1, 2].map((daysAgo) => ({
    date: addDays(today, -daysAgo),
    ml: [1000, 2500, 1750][daysAgo] ?? 1000,
    sample: true,
  }))

  return {
    tasks,
    habitLogs,
    transactions,
    debts: [
      {
        id: 'sample-debt-loan',
        name: 'Personal loan',
        total: 180000,
        paid: 108000,
        note: 'Clear this before putting more into trading.',
        createdAt: stamp(40),
        sample: true,
      },
    ],
    weights,
    measurements: [
      {
        id: 'sample-measure-1',
        date: addDays(today, -7),
        waist: 88,
        chest: 96,
        hips: 98,
        arm: 32,
        thigh: 54,
        note: '',
        createdAt: stamp(7),
        sample: true,
      },
    ],
    workouts,
    steps,
    water,
    meals,
  }
}

function tx(
  id: string,
  type: Transaction['type'],
  amount: number,
  categoryId: string,
  categoryName: string,
  date: string,
  note: string,
  order: number,
): Transaction {
  return {
    id,
    type,
    amount,
    categoryId,
    categoryName,
    date,
    note,
    createdAt: `${date}T0${order % 9}:00:00.000Z`,
    sample: true,
  }
}

function workout(
  id: string,
  date: string,
  exerciseId: string,
  sets: number | null,
  reps: number | null,
  weightKg: number | null,
  durationMin: number | null,
  bodyWeightKg: number,
): WorkoutEntry {
  const exercise = exerciseById(EXERCISES, exerciseId)
  return {
    id,
    date,
    exerciseId,
    exerciseName: exercise?.name ?? exerciseId,
    muscle: exercise?.muscle ?? 'full',
    sets,
    reps,
    weightKg,
    durationMin,
    calories: estimateCalories({
      met: exercise?.met,
      kcalPerRep: exercise?.kcalPerRep,
      sets,
      reps,
      durationMin,
      bodyWeightKg,
    }),
    note: '',
    planId: null,
    createdAt: `${date}T06:30:00.000Z`,
    sample: true,
  }
}

function meal(
  id: string,
  date: string,
  slot: Meal['slot'],
  name: string,
  servings: number,
  calories: number,
  protein: number,
  carbs: number,
  fat: number,
): Meal {
  return {
    id,
    date,
    slot,
    name,
    servings,
    calories,
    protein,
    carbs,
    fat,
    createdAt: `${date}T09:00:00.000Z`,
    sample: true,
  }
}
