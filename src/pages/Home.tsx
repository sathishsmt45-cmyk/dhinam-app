import { Droplets, Flame, Footprints, Moon, Settings, Sun } from 'lucide-react'
import type { ReactNode } from 'react'
import { Ring } from '../components/Ring'
import { Bar, Button, Card, IconButton } from '../components/ui'
import { debtSummary, habitStreak, sumMeals, taskInToday, weightDelta, workoutStreak } from '../lib/calc'
import { istHour, todayISO } from '../lib/dates'
import { formatFull, inr, trimNum, waterText } from '../lib/format'
import { getPlan, planDay } from '../lib/plans'
import { go, pathFor } from '../lib/route'
import { stepsOn, useStore, waterOn } from '../lib/store'
import { useX } from '../lib/i18nExtra'
import { buildNudges } from '../lib/nudges'

export function Home() {
  const store = useStore()
  const x = useX()
  const nudges = buildNudges(store)
  const today = todayISO()
  const hour = istHour()
  const greeting =
    hour < 12 ? store.t('goodMorning') : hour < 17 ? store.t('goodAfternoon') : hour < 21 ? store.t('goodEvening') : store.t('goodNight')
  const debt = debtSummary(store.debts)
  const todayTasks = store.tasks.filter((task) => taskInToday(task, today))
  const doneCount = todayTasks.filter((task) =>
    task.recurring ? store.habitLogs.some((log) => log.taskId === task.id && log.date === today) : task.completed,
  ).length
  const meals = sumMeals(store.meals.filter((meal) => meal.date === today))
  const spent = store.transactions.filter((tx) => tx.type === 'expense' && tx.date === today).reduce((sum, tx) => sum + tx.amount, 0)
  const month = today.slice(0, 7)
  const monthIncome = store.transactions.filter((tx) => tx.type === 'income' && tx.date.startsWith(month)).reduce((sum, tx) => sum + tx.amount, 0)
  const monthExpense = store.transactions.filter((tx) => tx.type === 'expense' && tx.date.startsWith(month)).reduce((sum, tx) => sum + tx.amount, 0)
  const weight = weightDelta(store.weights)
  const plan = getPlan(store.settings.activePlanId)
  const day = plan ? planDay(plan, today) : undefined
  const logged = store.workouts.some((entry) => entry.date === today)
  const streak = workoutStreak(today, store.workouts, store.settings.restDays, store.settings.scheduleFrom)
  const bestHabit = bestHabitStreak(store.tasks, store.habitLogs, today)
  const water = waterOn(store.water, today)
  const steps = stepsOn(store.steps, today)
  const dark = store.resolvedDark

  return (
    <div>
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">{store.t('appName')}</p>
          <p className="mt-2 text-sm text-muted">{formatFull(today, store.settings.lang)}</p>
          <h1 className="mt-1 font-display text-[2rem] leading-[1.05] tracking-tight">
            {greeting}
            <span className="block">{store.settings.name}</span>
          </h1>
        </div>
        <div className="flex gap-2">
          <IconButton
            label={store.t('theme')}
            onClick={() => void store.setSettings({ theme: dark ? 'light' : 'dark' })}
          >
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </IconButton>
          <IconButton label={store.t('settings')} href="#/settings">
            <Settings className="h-5 w-5" />
          </IconButton>
        </div>
      </div>

      {nudges.length > 0 && (
        <Card className="mb-3 border-pop/40 bg-pop-soft">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pop">{x('nudgesTitle')}</p>
          <ul className="mt-2 flex flex-col gap-1.5">
            {nudges.slice(0, 5).map((n) => (
              <li key={n.id}>
                <a href={n.href} className="text-sm font-medium underline-offset-2 hover:underline">
                  {x(n.key, n.vars)}
                </a>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="mb-3 border-accent/30 bg-accent-soft">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">{store.t('debtFirst')}</p>
        {store.debts.length === 0 ? (
          <>
            <p className="mt-2 font-medium">{store.t('noDebtsHome')}</p>
            <p className="mt-1 text-sm text-muted">{store.t('debtEmptyBody')}</p>
            <Button className="mt-3" variant="primary" onClick={() => go('#/money')}>
              {store.t('addDebt')}
            </Button>
          </>
        ) : (
          <>
            <p className="mt-2 font-display text-3xl nums">{inr(debt.remaining)}</p>
            <p className="mt-1 text-sm text-muted">
              {store.tf('leftToPay', { left: inr(debt.remaining), total: inr(debt.total) })}
              {store.debts.length > 1 ? ` · ${store.tf('acrossDebts', { n: store.debts.length })}` : ` · ${store.debts[0]?.name}`}
            </p>
            <div className="mt-3">
              <Bar value={debt.pct} tone="pop" />
            </div>
            <p className="mt-2 text-sm">{store.t('debtHint')}</p>
          </>
        )}
      </Card>

      {store.hasSample && (
        <div className="mb-3 rounded-2xl border border-line bg-card px-4 py-3 text-sm">
          <p>{store.t('sampleBanner')}</p>
          <button type="button" className="mt-2 font-medium text-accent" onClick={() => void store.removeSample()}>
            {store.t('removeSample')}
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <DashCard title={store.t('tasks')} onClick={() => go('#/tasks')}>
          <p className="font-display text-3xl nums">
            {todayTasks.length === 0 ? '—' : store.tf('tasksOf', { done: doneCount, total: todayTasks.length })}
          </p>
          <p className="mt-1 text-sm text-muted">
            {todayTasks.length === 0 ? store.t('addOne') : doneCount === todayTasks.length ? store.t('allDone') : store.t('stillOpen')}
          </p>
          {bestHabit > 0 && (
            <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-warn">
              <Flame className="h-3.5 w-3.5" />
              {store.tf('streakDays', { n: bestHabit })}
            </p>
          )}
        </DashCard>
        <DashCard title={store.t('money')} onClick={() => go('#/money')}>
          <p className="font-display text-3xl nums">{inr(spent)}</p>
          <p className="mt-1 text-sm text-muted">
            {store.t('spent')} · {store.t('savings')} {inr(monthIncome - monthExpense)}
          </p>
        </DashCard>
        <DashCard title={store.t('food')} onClick={() => go('#/food')}>
          <div className="flex items-center gap-3">
            <Ring value={meals.calories} max={store.settings.calorieGoal} size={64} stroke={6} label={store.t('calories')}>
              <span className="font-display text-sm nums">{Math.round(meals.calories)}</span>
            </Ring>
            <p className="text-sm text-muted">{store.tf('ofGoal', { value: Math.round(meals.calories), goal: store.settings.calorieGoal })}</p>
          </div>
        </DashCard>
        <DashCard title={store.t('workout')} onClick={() => go(pathFor('body', 'workout', 'today'))}>
          <p className="font-display text-2xl leading-tight">
            {!plan ? store.t('homeWorkoutNone') : day?.rest ? store.t('homeWorkoutRest') : logged ? store.t('homeWorkoutLogged') : store.t('homeWorkoutTrain')}
          </p>
          <p className="mt-1 text-sm text-muted">
            {plan ? (store.settings.lang === 'ta' ? plan.nameTa : plan.name) : store.t('plans')}
            {streak > 0 ? ` · ${store.tf('streakDays', { n: streak })}` : ''}
          </p>
        </DashCard>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-3">
        <Mini label={store.t('weight')} value={weight.latest ? `${trimNum(weight.latest)}` : '—'} hint={store.t('kg')} onClick={() => go(pathFor('body', 'measure'))} />
        <Mini label={store.t('steps')} value={steps ? steps.toLocaleString('en-IN') : '—'} hint={<Footprints className="h-3.5 w-3.5" />} onClick={() => go(pathFor('body', 'activity'))} />
        <Mini label={store.t('water')} value={waterText(water)} hint={<Droplets className="h-3.5 w-3.5" />} onClick={() => go(pathFor('body', 'activity'))} />
      </div>

      {!store.hasSample && store.tasks.length === 0 && store.transactions.length === 0 && store.meals.length === 0 && (
        <div className="mt-4">
          <Button variant="outline" className="w-full" onClick={() => void store.loadSample()}>
            {store.t('trySample')}
          </Button>
          <p className="mt-3 text-center text-xs leading-relaxed text-muted">{store.t('onDevice')}</p>
        </div>
      )}
    </div>
  )
}

function DashCard({ title, children, onClick }: { title: string; children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="rounded-2xl border border-line bg-card p-3 text-left">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{title}</p>
      <div className="mt-2">{children}</div>
    </button>
  )
}

function Mini({
  label,
  value,
  hint,
  onClick,
}: {
  label: string
  value: string
  hint: ReactNode
  onClick: () => void
}) {
  return (
    <button type="button" onClick={onClick} className="rounded-2xl border border-line bg-card px-3 py-3 text-left">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-display text-lg nums leading-none">{value}</p>
      <p className="mt-1 flex items-center gap-1 text-xs text-muted">{hint}</p>
    </button>
  )
}

function bestHabitStreak(tasks: { id: string; recurring: boolean }[], logs: { taskId: string; date: string }[], today: string) {
  let best = 0
  for (const task of tasks) {
    if (!task.recurring) continue
    const dates = logs.filter((log) => log.taskId === task.id).map((log) => log.date)
    best = Math.max(best, habitStreak(today, dates))
  }
  return best
}
