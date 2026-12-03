import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { buildBackup, parseBackup } from './backup'
import { kvGet, kvSet } from './db'
import { mergeCategories, normalizeSettings, DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from './defaults'
import { downloadJson } from './download'
import { EMPTY_EXTRA, normalizeExtra, type Extra } from './extra'
import { EXERCISES } from './exercises'
import { FOODS } from './foods'
import { fill, translate, type LangKey } from './i18n'
import { latestWeight } from './calc'
import { uid } from './id'
import { entriesFromPlan, getPlan, planDay, restDaysOf } from './plans'
import { buildSample } from './sample'
import { todayISO } from './dates'
import type {
  AppState,
  Category,
  Debt,
  Exercise,
  Food,
  HabitLog,
  Meal,
  Measurement,
  Settings,
  StepLog,
  Task,
  Transaction,
  TxType,
  WaterLog,
  WeightLog,
  WorkoutEntry,
} from '../types'

type TaskDraft = Omit<Task, 'id' | 'createdAt' | 'sample' | 'completed' | 'completedAt' | 'completedOn'>
type TxDraft = Omit<Transaction, 'id' | 'createdAt' | 'sample'>
type DebtDraft = Omit<Debt, 'id' | 'createdAt' | 'sample'>
type MeasureDraft = Omit<Measurement, 'id' | 'createdAt' | 'sample'>
type WorkoutDraft = Omit<WorkoutEntry, 'id' | 'createdAt' | 'sample'>
type MealDraft = Omit<Meal, 'id' | 'createdAt' | 'sample'>
type ExerciseDraft = Omit<Exercise, 'custom'>
type FoodDraft = Omit<Food, 'custom'>

interface StoreValue extends AppState {
  ready: boolean
  flash: string | null
  resolvedDark: boolean
  exercises: Exercise[]
  foods: Food[]
  effectiveBodyWeight: number
  hasSample: boolean
  t: (key: LangKey) => string
  tf: (key: LangKey, vars: Record<string, string | number>) => string
  dismissFlash: () => void
  showFlash: (message: string) => void
  setSettings: (patch: Partial<Settings>, message?: string) => Promise<void>
  saveExtra: (patch: Partial<Extra>, message?: string) => Promise<void>
  saveTask: (draft: TaskDraft, id?: string) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  toggleTask: (id: string) => Promise<void>
  saveTransaction: (draft: TxDraft, id?: string) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>
  addCategory: (name: string, kind: TxType) => Promise<Category | null>
  saveDebt: (draft: DebtDraft, id?: string) => Promise<void>
  deleteDebt: (id: string) => Promise<void>
  logDebtPayment: (debtId: string, amount: number, date: string, asExpense: boolean) => Promise<void>
  saveWeight: (date: string, kg: number) => Promise<void>
  deleteWeight: (id: string) => Promise<void>
  saveMeasurement: (draft: MeasureDraft, id?: string) => Promise<void>
  deleteMeasurement: (id: string) => Promise<void>
  saveWorkout: (draft: WorkoutDraft, id?: string) => Promise<void>
  deleteWorkout: (id: string) => Promise<void>
  logPlanSession: (planId: string, date: string) => Promise<void>
  startPlan: (planId: string) => Promise<void>
  stopPlan: () => Promise<void>
  toggleRestDay: (weekdayNum: number) => Promise<void>
  saveExercise: (draft: ExerciseDraft, id?: string) => Promise<void>
  deleteExercise: (id: string) => Promise<void>
  setSteps: (date: string, steps: number) => Promise<void>
  addWaterMl: (date: string, ml: number) => Promise<void>
  setWaterMl: (date: string, ml: number) => Promise<void>
  saveMeal: (draft: MealDraft, id?: string) => Promise<void>
  deleteMeal: (id: string) => Promise<void>
  saveFood: (draft: FoodDraft, id?: string) => Promise<void>
  deleteFood: (id: string) => Promise<void>
  exportBackup: () => void
  importBackup: (raw: unknown) => Promise<boolean>
  loadSample: () => Promise<void>
  removeSample: () => Promise<void>
  clearAll: () => Promise<void>
}

const EMPTY: AppState = {
  tasks: [],
  habitLogs: [],
  transactions: [],
  categories: DEFAULT_CATEGORIES,
  debts: [],
  weights: [],
  measurements: [],
  workouts: [],
  customExercises: [],
  steps: [],
  water: [],
  meals: [],
  customFoods: [],
  settings: DEFAULT_SETTINGS,
  extra: EMPTY_EXTRA,
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(EMPTY)
  const [ready, setReady] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)
  const [resolvedDark, setResolvedDark] = useState(() => document.documentElement.classList.contains('dark'))
  const stateRef = useRef(state)
  stateRef.current = state

  const say = useCallback((key: LangKey) => {
    setFlash(translate(stateRef.current.settings.lang, key))
  }, [])

  const write = useCallback(async (patch: Partial<AppState>, message?: string) => {
    const next = { ...stateRef.current, ...patch }
    stateRef.current = next
    setState(next)
    try {
      await Promise.all(Object.entries(patch).map(([key, value]) => kvSet(key, value)))
      if (message) setFlash(message)
    } catch {
      setFlash(translate(next.settings.lang, 'storageFull'))
    }
  }, [])

  useEffect(() => {
    let cancel = false
    loadFromDb()
      .then((loaded) => {
        if (cancel) return
        stateRef.current = loaded
        setState(loaded)
        setReady(true)
      })
      .catch(() => {
        if (cancel) return
        setReady(true)
        setFlash('Could not read saved data on this phone.')
      })
    return () => {
      cancel = true
    }
  }, [])

  useEffect(() => {
    if (!flash) return
    const id = window.setTimeout(() => setFlash(null), 2800)
    return () => window.clearTimeout(id)
  }, [flash])

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const theme = state.settings.theme
      const dark = theme === 'dark' || (theme === 'system' && media.matches)
      document.documentElement.classList.toggle('dark', dark)
      setResolvedDark(dark)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0f0c29' : '#f6f4ff')
      try {
        localStorage.setItem('dhinam-theme', theme)
      } catch {
        /* private mode */
      }
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [state.settings.theme])

  const t = useCallback((key: LangKey) => translate(state.settings.lang, key), [state.settings.lang])
  const tf = useCallback(
    (key: LangKey, vars: Record<string, string | number>) => fill(translate(state.settings.lang, key), vars),
    [state.settings.lang],
  )

  const setSettings = useCallback(
    async (patch: Partial<Settings>, message?: string) => {
      const settings = normalizeSettings({ ...stateRef.current.settings, ...patch })
      await write({ settings }, message)
    },
    [write],
  )

  const saveExtra = useCallback(
    async (patch: Partial<Extra>, message?: string) => {
      const extra = normalizeExtra({ ...stateRef.current.extra, ...patch })
      await write({ extra }, message)
    },
    [write],
  )

  const saveTask = useCallback(
    async (draft: TaskDraft, id?: string) => {
      if (!draft.title.trim()) {
        say('needTitle')
        return
      }
      const tasks = stateRef.current.tasks
      const now = new Date().toISOString()
      const next = id
        ? tasks.map((task) => (task.id === id ? { ...task, ...draft, title: draft.title.trim() } : task))
        : [
            ...tasks,
            {
              ...draft,
              title: draft.title.trim(),
              id: uid(),
              createdAt: now,
              completed: false,
              completedAt: null,
              completedOn: null,
            },
          ]
      await write({ tasks: next }, translate(stateRef.current.settings.lang, 'saved'))
    },
    [say, write],
  )

  const deleteTask = useCallback(
    async (id: string) => {
      await write(
        {
          tasks: stateRef.current.tasks.filter((task) => task.id !== id),
          habitLogs: stateRef.current.habitLogs.filter((log) => log.taskId !== id),
        },
        translate(stateRef.current.settings.lang, 'deleted'),
      )
    },
    [write],
  )

  const toggleTask = useCallback(
    async (id: string) => {
      const current = stateRef.current
      const task = current.tasks.find((item) => item.id === id)
      if (!task) return
      const today = todayISO()
      if (task.recurring) {
        const existing = current.habitLogs.find((log) => log.taskId === id && log.date === today)
        const habitLogs = existing
          ? current.habitLogs.filter((log) => log.id !== existing.id)
          : [...current.habitLogs, { id: uid(), taskId: id, date: today }]
        await write({ habitLogs })
        return
      }
      const completed = !task.completed
      const tasks = current.tasks.map((item) =>
        item.id === id
          ? {
              ...item,
              completed,
              completedAt: completed ? new Date().toISOString() : null,
              completedOn: completed ? today : null,
            }
          : item,
      )
      await write({ tasks })
    },
    [write],
  )

  const saveTransaction = useCallback(
    async (draft: TxDraft, id?: string) => {
      const transactions = stateRef.current.transactions
      const next = id
        ? transactions.map((tx) => (tx.id === id ? { ...tx, ...draft } : tx))
        : [...transactions, { ...draft, id: uid(), createdAt: new Date().toISOString() }]
      await write({ transactions: next }, translate(stateRef.current.settings.lang, 'saved'))
    },
    [write],
  )

  const deleteTransaction = useCallback(
    async (id: string) => {
      await write(
        { transactions: stateRef.current.transactions.filter((tx) => tx.id !== id) },
        translate(stateRef.current.settings.lang, 'deleted'),
      )
    },
    [write],
  )

  const addCategory = useCallback(
    async (name: string, kind: TxType) => {
      const trimmed = name.trim()
      if (!trimmed) return null
      const existing = stateRef.current.categories.find(
        (category) => category.kind === kind && category.name.toLowerCase() === trimmed.toLowerCase(),
      )
      if (existing) return existing
      const created: Category = { id: uid(), name: trimmed, kind, custom: true }
      await write({ categories: [...stateRef.current.categories, created] })
      return created
    },
    [write],
  )

  const saveDebt = useCallback(
    async (draft: DebtDraft, id?: string) => {
      const debts = stateRef.current.debts
      const next = id
        ? debts.map((debt) => (debt.id === id ? { ...debt, ...draft, name: draft.name.trim() } : debt))
        : [...debts, { ...draft, name: draft.name.trim(), id: uid(), createdAt: new Date().toISOString() }]
      await write({ debts: next }, translate(stateRef.current.settings.lang, 'saved'))
    },
    [write],
  )

  const deleteDebt = useCallback(
    async (id: string) => {
      await write(
        { debts: stateRef.current.debts.filter((debt) => debt.id !== id) },
        translate(stateRef.current.settings.lang, 'deleted'),
      )
    },
    [write],
  )

  const logDebtPayment = useCallback(
    async (debtId: string, amount: number, date: string, asExpense: boolean) => {
      const current = stateRef.current
      const debt = current.debts.find((item) => item.id === debtId)
      if (!debt) return
      const debts = current.debts.map((item) => (item.id === debtId ? { ...item, paid: roundMoney(item.paid + amount) } : item))
      let transactions = current.transactions
      if (asExpense) {
        const category = current.categories.find((item) => item.id === 'debt-emi')
          ?? current.categories.find((item) => item.kind === 'expense')
        transactions = [
          ...transactions,
          {
            id: uid(),
            type: 'expense',
            amount,
            categoryId: category?.id ?? 'debt-emi',
            categoryName: category?.name ?? 'Debt/EMI',
            date,
            note: fill(translate(current.settings.lang, 'toward'), { name: debt.name }),
            createdAt: new Date().toISOString(),
          },
        ]
      }
      await write({ debts, transactions }, translate(current.settings.lang, 'paymentLogged'))
    },
    [write],
  )

  const saveWeight = useCallback(
    async (date: string, kg: number) => {
      const weights = stateRef.current.weights
      const existing = weights.find((entry) => entry.date === date)
      const next = existing
        ? weights.map((entry) =>
            entry.date === date ? { id: entry.id, date, kg, createdAt: entry.createdAt } : entry,
          )
        : [...weights, { id: uid(), date, kg, createdAt: new Date().toISOString() }]
      await write({ weights: next }, translate(stateRef.current.settings.lang, 'weightSaved'))
    },
    [write],
  )

  const deleteWeight = useCallback(
    async (id: string) => {
      await write(
        { weights: stateRef.current.weights.filter((entry) => entry.id !== id) },
        translate(stateRef.current.settings.lang, 'deleted'),
      )
    },
    [write],
  )

  const saveMeasurement = useCallback(
    async (draft: MeasureDraft, id?: string) => {
      const measurements = stateRef.current.measurements
      const next = id
        ? measurements.map((entry) => (entry.id === id ? { ...entry, ...draft } : entry))
        : [...measurements, { ...draft, id: uid(), createdAt: new Date().toISOString() }]
      await write({ measurements: next }, translate(stateRef.current.settings.lang, 'measureSaved'))
    },
    [write],
  )

  const deleteMeasurement = useCallback(
    async (id: string) => {
      await write(
        { measurements: stateRef.current.measurements.filter((entry) => entry.id !== id) },
        translate(stateRef.current.settings.lang, 'deleted'),
      )
    },
    [write],
  )

  const saveWorkout = useCallback(
    async (draft: WorkoutDraft, id?: string) => {
      const workouts = stateRef.current.workouts
      const next = id
        ? workouts.map((entry) => (entry.id === id ? { ...entry, ...draft } : entry))
        : [...workouts, { ...draft, id: uid(), createdAt: new Date().toISOString() }]
      await write({ workouts: next }, translate(stateRef.current.settings.lang, 'saved'))
    },
    [write],
  )

  const deleteWorkout = useCallback(
    async (id: string) => {
      await write(
        { workouts: stateRef.current.workouts.filter((entry) => entry.id !== id) },
        translate(stateRef.current.settings.lang, 'workoutDeleted'),
      )
    },
    [write],
  )

  const logPlanSession = useCallback(
    async (planId: string, date: string) => {
      const current = stateRef.current
      const plan = getPlan(planId)
      if (!plan) return
      const day = planDay(plan, date)
      if (!day || day.rest) return
      const body = latestWeight(current.weights)?.kg ?? current.settings.bodyWeightKg
      const exercises = [...EXERCISES, ...current.customExercises]
      const drafts = entriesFromPlan(plan, date, exercises, body, current.workouts)
      if (drafts.length === 0) {
        say(day.items.length > 0 ? 'nothingToAdd' : 'emptyWorkout')
        return
      }
      const added: WorkoutEntry[] = drafts.map((draft) => ({
        ...draft,
        id: uid(),
        createdAt: new Date().toISOString(),
      }))
      const skipped = day.items.length - drafts.length
      await write(
        { workouts: [...current.workouts, ...added] },
        translate(current.settings.lang, skipped > 0 ? 'loggedPartial' : 'sessionLogged'),
      )
    },
    [say, write],
  )

  const startPlan = useCallback(
    async (planId: string) => {
      const plan = getPlan(planId)
      if (!plan) return
      await setSettings(
        { activePlanId: plan.id, restDays: restDaysOf(plan), scheduleFrom: todayISO() },
        translate(stateRef.current.settings.lang, 'planStarted'),
      )
    },
    [setSettings],
  )

  const stopPlan = useCallback(async () => {
    await setSettings(
      { activePlanId: null, restDays: [], scheduleFrom: null },
      translate(stateRef.current.settings.lang, 'planStopped'),
    )
  }, [setSettings])

  const toggleRestDay = useCallback(
    async (weekdayNum: number) => {
      const settings = stateRef.current.settings
      const has = settings.restDays.includes(weekdayNum)
      const restDays = has ? settings.restDays.filter((day) => day !== weekdayNum) : [...settings.restDays, weekdayNum]
      const scheduleFrom = restDays.length === 0 && !settings.activePlanId ? null : (settings.scheduleFrom ?? todayISO())
      await setSettings({ restDays, scheduleFrom })
    },
    [setSettings],
  )

  const saveExercise = useCallback(
    async (draft: ExerciseDraft, id?: string) => {
      const customExercises = stateRef.current.customExercises
      const nextId = id || draft.id || uid()
      const nextExercise: Exercise = { ...draft, name: draft.name.trim(), custom: true, id: nextId }
      const next = customExercises.some((exercise) => exercise.id === nextId)
        ? customExercises.map((exercise) => (exercise.id === nextId ? nextExercise : exercise))
        : [...customExercises, nextExercise]
      await write({ customExercises: next }, translate(stateRef.current.settings.lang, 'exerciseSaved'))
    },
    [write],
  )

  const deleteExercise = useCallback(
    async (id: string) => {
      await write(
        { customExercises: stateRef.current.customExercises.filter((exercise) => exercise.id !== id) },
        translate(stateRef.current.settings.lang, 'deleted'),
      )
    },
    [write],
  )

  const setSteps = useCallback(
    async (date: string, steps: number) => {
      const kept = stateRef.current.steps.filter((entry) => entry.date !== date)
      await write({ steps: [...kept, { date, steps }] }, translate(stateRef.current.settings.lang, 'stepsSaved'))
    },
    [write],
  )

  const setWaterMl = useCallback(
    async (date: string, ml: number) => {
      const kept = stateRef.current.water.filter((entry) => entry.date !== date)
      await write({ water: [...kept, { date, ml: Math.max(0, Math.round(ml)) }] })
    },
    [write],
  )

  const addWaterMl = useCallback(
    async (date: string, ml: number) => {
      const current = waterOn(stateRef.current.water, date)
      await setWaterMl(date, current + ml)
    },
    [setWaterMl],
  )

  const saveMeal = useCallback(
    async (draft: MealDraft, id?: string) => {
      const meals = stateRef.current.meals
      const next = id
        ? meals.map((meal) => (meal.id === id ? { ...meal, ...draft, name: draft.name.trim() } : meal))
        : [...meals, { ...draft, name: draft.name.trim(), id: uid(), createdAt: new Date().toISOString() }]
      await write({ meals: next }, translate(stateRef.current.settings.lang, 'mealSaved'))
    },
    [write],
  )

  const deleteMeal = useCallback(
    async (id: string) => {
      await write(
        { meals: stateRef.current.meals.filter((meal) => meal.id !== id) },
        translate(stateRef.current.settings.lang, 'deleted'),
      )
    },
    [write],
  )

  const saveFood = useCallback(
    async (draft: FoodDraft, id?: string) => {
      const customFoods = stateRef.current.customFoods
      const nextId = id || draft.id || uid()
      const nextFood: Food = { ...draft, name: draft.name.trim(), custom: true, id: nextId }
      const next = customFoods.some((food) => food.id === nextId)
        ? customFoods.map((food) => (food.id === nextId ? nextFood : food))
        : [...customFoods, nextFood]
      await write({ customFoods: next }, translate(stateRef.current.settings.lang, 'foodSaved'))
    },
    [write],
  )

  const deleteFood = useCallback(
    async (id: string) => {
      await write(
        { customFoods: stateRef.current.customFoods.filter((food) => food.id !== id) },
        translate(stateRef.current.settings.lang, 'deleted'),
      )
    },
    [write],
  )

  const exportBackup = useCallback(() => {
    const current = stateRef.current
    const stamp = todayISO()
    downloadJson(`dhinam-backup-${stamp}.json`, buildBackup(current))
    say('exported')
  }, [say])

  const importBackup = useCallback(
    async (raw: unknown) => {
      const parsed = parseBackup(raw)
      if (!parsed) {
        say('importBad')
        return false
      }
      await write({ ...parsed, extra: { ...parsed.extra, lock: stateRef.current.extra.lock } }, translate(stateRef.current.settings.lang, 'imported'))
      return true
    },
    [say, write],
  )

  const loadSample = useCallback(async () => {
    const current = stripSample(stateRef.current)
    const sample = buildSample(todayISO())
    const stepDates = new Set(current.steps.map((entry) => entry.date))
    const waterDates = new Set(current.water.map((entry) => entry.date))
    await write(
      {
        ...current,
        tasks: [...current.tasks, ...sample.tasks],
        habitLogs: [...current.habitLogs, ...sample.habitLogs],
        transactions: [...current.transactions, ...sample.transactions],
        debts: [...current.debts, ...sample.debts],
        weights: [...current.weights, ...sample.weights],
        measurements: [...current.measurements, ...sample.measurements],
        workouts: [...current.workouts, ...sample.workouts],
        meals: [...current.meals, ...sample.meals],
        steps: [...current.steps, ...sample.steps.filter((entry) => !stepDates.has(entry.date))],
        water: [...current.water, ...sample.water.filter((entry) => !waterDates.has(entry.date))],
      },
      translate(current.settings.lang, 'sampleReady'),
    )
  }, [write])

  const removeSample = useCallback(async () => {
    await write(stripSample(stateRef.current), translate(stateRef.current.settings.lang, 'sampleGone'))
  }, [write])

  const clearAll = useCallback(async () => {
    const settings = normalizeSettings({
      ...stateRef.current.settings,
      activePlanId: null,
      restDays: [],
      scheduleFrom: null,
    })
    await write(
      {
        ...EMPTY,
        categories: DEFAULT_CATEGORIES,
        settings,
        extra: { ...EMPTY_EXTRA, lock: stateRef.current.extra.lock, reminders: stateRef.current.extra.reminders },
      },
      translate(settings.lang, 'wiped'),
    )
  }, [write])

  const exercises = useMemo(() => [...EXERCISES, ...state.customExercises], [state.customExercises])
  const foods = useMemo(() => [...FOODS, ...state.customFoods], [state.customFoods])
  const effectiveBodyWeight = latestWeight(state.weights)?.kg ?? state.settings.bodyWeightKg
  const hasSample = collectionHasSample(state)

  const value = useMemo<StoreValue>(
    () => ({
      ...state,
      ready,
      flash,
      resolvedDark,
      exercises,
      foods,
      effectiveBodyWeight,
      hasSample,
      t,
      tf,
      dismissFlash: () => setFlash(null),
      showFlash: (message: string) => setFlash(message),
      setSettings,
      saveExtra,
      saveTask,
      deleteTask,
      toggleTask,
      saveTransaction,
      deleteTransaction,
      addCategory,
      saveDebt,
      deleteDebt,
      logDebtPayment,
      saveWeight,
      deleteWeight,
      saveMeasurement,
      deleteMeasurement,
      saveWorkout,
      deleteWorkout,
      logPlanSession,
      startPlan,
      stopPlan,
      toggleRestDay,
      saveExercise,
      deleteExercise,
      setSteps,
      addWaterMl,
      setWaterMl,
      saveMeal,
      deleteMeal,
      saveFood,
      deleteFood,
      exportBackup,
      importBackup,
      loadSample,
      removeSample,
      clearAll,
    }),
    [
      state,
      ready,
      flash,
      resolvedDark,
      exercises,
      foods,
      effectiveBodyWeight,
      hasSample,
      t,
      tf,
      setSettings,
      saveExtra,
      saveTask,
      deleteTask,
      toggleTask,
      saveTransaction,
      deleteTransaction,
      addCategory,
      saveDebt,
      deleteDebt,
      logDebtPayment,
      saveWeight,
      deleteWeight,
      saveMeasurement,
      deleteMeasurement,
      saveWorkout,
      deleteWorkout,
      logPlanSession,
      startPlan,
      stopPlan,
      toggleRestDay,
      saveExercise,
      deleteExercise,
      setSteps,
      addWaterMl,
      setWaterMl,
      saveMeal,
      deleteMeal,
      saveFood,
      deleteFood,
      exportBackup,
      importBackup,
      loadSample,
      removeSample,
      clearAll,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext)
  if (!value) throw new Error('useStore must be used inside StoreProvider')
  return value
}

export function stepsOn(logs: StepLog[], date: string): number {
  const rows = logs.filter((entry) => entry.date === date)
  return rows.at(-1)?.steps ?? 0
}

export function waterOn(logs: WaterLog[], date: string): number {
  const rows = logs.filter((entry) => entry.date === date)
  return rows.at(-1)?.ml ?? 0
}

async function loadFromDb(): Promise<AppState> {
  const [tasks, habitLogs, transactions, savedCategories, debts, weights, measurements, workouts, customExercises, steps, water, meals, customFoods, savedSettings, savedExtra] =
    await Promise.all([
      kvGet<Task[]>('tasks'),
      kvGet<HabitLog[]>('habitLogs'),
      kvGet<Transaction[]>('transactions'),
      kvGet<Category[]>('categories'),
      kvGet<Debt[]>('debts'),
      kvGet<WeightLog[]>('weights'),
      kvGet<Measurement[]>('measurements'),
      kvGet<WorkoutEntry[]>('workouts'),
      kvGet<Exercise[]>('customExercises'),
      kvGet<StepLog[]>('steps'),
      kvGet<WaterLog[]>('water'),
      kvGet<Meal[]>('meals'),
      kvGet<Food[]>('customFoods'),
      kvGet<Settings>('settings'),
      kvGet<unknown>('extra'),
    ])
  const categories = mergeCategories(Array.isArray(savedCategories) ? savedCategories : [])
  const settings = normalizeSettings(savedSettings)
  if (!savedSettings) await kvSet('settings', settings)
  if (!Array.isArray(savedCategories) || savedCategories.length !== categories.length) await kvSet('categories', categories)
  return {
    tasks: Array.isArray(tasks) ? tasks : [],
    habitLogs: Array.isArray(habitLogs) ? habitLogs : [],
    transactions: Array.isArray(transactions) ? transactions : [],
    categories,
    debts: Array.isArray(debts) ? debts : [],
    weights: Array.isArray(weights) ? weights : [],
    measurements: Array.isArray(measurements) ? measurements : [],
    workouts: Array.isArray(workouts) ? workouts : [],
    customExercises: Array.isArray(customExercises) ? customExercises : [],
    steps: Array.isArray(steps) ? steps : [],
    water: Array.isArray(water) ? water : [],
    meals: Array.isArray(meals) ? meals : [],
    customFoods: Array.isArray(customFoods) ? customFoods : [],
    settings,
    extra: normalizeExtra(savedExtra),
  }
}

function stripSample(state: AppState): AppState {
  const tasks = state.tasks.filter((item) => !item.sample)
  const taskIds = new Set(tasks.map((task) => task.id))
  return {
    ...state,
    tasks,
    habitLogs: state.habitLogs.filter((log) => !log.sample && taskIds.has(log.taskId)),
    transactions: state.transactions.filter((item) => !item.sample),
    debts: state.debts.filter((item) => !item.sample),
    weights: state.weights.filter((item) => !item.sample),
    measurements: state.measurements.filter((item) => !item.sample),
    workouts: state.workouts.filter((item) => !item.sample),
    meals: state.meals.filter((item) => !item.sample),
    steps: state.steps.filter((item) => !item.sample),
    water: state.water.filter((item) => !item.sample),
  }
}

function collectionHasSample(state: AppState): boolean {
  return (
    state.tasks.some((item) => item.sample) ||
    state.habitLogs.some((item) => item.sample) ||
    state.transactions.some((item) => item.sample) ||
    state.debts.some((item) => item.sample) ||
    state.weights.some((item) => item.sample) ||
    state.measurements.some((item) => item.sample) ||
    state.workouts.some((item) => item.sample) ||
    state.meals.some((item) => item.sample) ||
    state.steps.some((item) => item.sample) ||
    state.water.some((item) => item.sample)
  )
}

function roundMoney(n: number): number {
  return Math.round(n * 100) / 100
}
