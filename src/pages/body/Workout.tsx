import { Flame } from 'lucide-react'
import { useMemo, useState } from 'react'
import { WorkoutBars } from '../../components/Charts'
import { ConfirmDialog, Sheet } from '../../components/Sheet'
import {
  Button,
  Card,
  DatePager,
  Empty,
  FieldError,
  SectionLabel,
  Segmented,
  SelectField,
  TextArea,
  TextField,
} from '../../components/ui'
import { estimateCalories, workoutStreak, workoutWeek } from '../../lib/calc'
import { cn } from '../../lib/cn'
import { addDays, todayISO, weekday } from '../../lib/dates'
import { formatSet, relativeDay, shortWeekday, trimNum } from '../../lib/format'
import { MUSCLE_ORDER, muscleKey } from '../../lib/labels'
import { parseNonNegative, parseOptionalNumber } from '../../lib/numbers'
import { formatPlanItem, getPlan, planDay, PLANS } from '../../lib/plans'
import { go, pathFor, type WorkoutView } from '../../lib/route'
import { useStore } from '../../lib/store'
import { ExerciseVideoButton } from '../../components/ExerciseVideo'
import type { Exercise, Muscle, Track, WorkoutEntry } from '../../types'

const DAY_KEYS = ['sunFull', 'monFull', 'tueFull', 'wedFull', 'thuFull', 'friFull', 'satFull'] as const
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]

export function Workout({ view }: { view: WorkoutView }) {
  const store = useStore()
  const [date, setDate] = useState(todayISO())
  const [log, setLog] = useState<null | { entry?: WorkoutEntry; exerciseId?: string }>(null)
  const [exerciseEditor, setExerciseEditor] = useState<Exercise | 'new' | null>(null)
  const [pending, setPending] = useState<null | { kind: 'workout' | 'exercise'; id: string }>(null)
  const today = todayISO()
  const streak = workoutStreak(today, store.workouts, store.settings.restDays, store.settings.scheduleFrom)
  const week = workoutWeek(today, store.workouts)
  const chart = week.map((row) => ({ ...row, label: shortWeekday(row.date, store.settings.lang) }))
  const hasChart = week.some((row) => row.sessions > 0)

  return (
    <div>
      <Segmented
        label={store.t('workout')}
        value={view}
        onChange={(next) => go(pathFor('body', 'workout', next))}
        options={[
          { value: 'today', label: store.t('today') },
          { value: 'library', label: store.t('library') },
          { value: 'plans', label: store.t('plans') },
        ]}
      />

      {view === 'today' && (
        <Today
          date={date}
          onDate={setDate}
          streak={streak}
          chart={chart}
          hasChart={hasChart}
          onLog={(exerciseId) => setLog({ exerciseId })}
          onEdit={(entry) => setLog({ entry })}
          onAskDelete={(id) => setPending({ kind: 'workout', id })}
        />
      )}
      {view === 'library' && (
        <Library
          onLog={(exerciseId) => setLog({ exerciseId })}
          onEdit={(exercise) => setExerciseEditor(exercise)}
          onCreate={() => setExerciseEditor('new')}
        />
      )}
      {view === 'plans' && <Plans onLogged={() => go(pathFor('body', 'workout', 'today'))} />}

      <Sheet
        open={log !== null}
        title={log?.entry ? store.t('editLog') : store.t('saveLog')}
        description={store.tf('usingWeight', { kg: trimNum(store.effectiveBodyWeight) })}
        onClose={() => setLog(null)}
      >
        {log && (
          <WorkoutForm
            date={log.entry?.date ?? date}
            entry={log.entry ?? null}
            exerciseId={log.exerciseId}
            onClose={() => setLog(null)}
            onDelete={(id) => {
              setLog(null)
              setPending({ kind: 'workout', id })
            }}
          />
        )}
      </Sheet>
      <Sheet
        open={exerciseEditor !== null}
        title={exerciseEditor && exerciseEditor !== 'new' ? store.t('editExercise') : store.t('customExercise')}
        onClose={() => setExerciseEditor(null)}
      >
        {exerciseEditor && (
          <ExerciseForm
            exercise={exerciseEditor === 'new' ? null : exerciseEditor}
            onClose={() => setExerciseEditor(null)}
            onDelete={(id) => {
              setExerciseEditor(null)
              setPending({ kind: 'exercise', id })
            }}
          />
        )}
      </Sheet>
      <ConfirmDialog
        open={pending !== null}
        title={store.t('deleteTitle')}
        body={store.t('deleteBody')}
        confirmLabel={store.t('yesDelete')}
        cancelLabel={store.t('keep')}
        danger
        onClose={() => setPending(null)}
        onConfirm={() => {
          if (!pending) return
          if (pending.kind === 'workout') void store.deleteWorkout(pending.id)
          else void store.deleteExercise(pending.id)
          setPending(null)
        }}
      />
    </div>
  )
}

function Today({
  date,
  onDate,
  streak,
  chart,
  hasChart,
  onLog,
  onEdit,
  onAskDelete,
}: {
  date: string
  onDate: (date: string) => void
  streak: number
  chart: { label: string; minutes: number; sessions: number }[]
  hasChart: boolean
  onLog: (exerciseId?: string) => void
  onEdit: (entry: WorkoutEntry) => void
  onAskDelete: (id: string) => void
}) {
  const store = useStore()
  const plan = getPlan(store.settings.activePlanId)
  const planned = plan ? planDay(plan, date) : undefined
  const isRest = store.settings.restDays.includes(weekday(date))
  const rows = store.workouts
    .filter((entry) => entry.date === date)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const burned = rows.reduce((sum, entry) => sum + entry.calories, 0)
  const sessionItems = plan && planned && !planned.rest && !isRest ? planned.items : []
  const loggedIds = new Set(rows.map((entry) => entry.exerciseId))
  const sessionDone = sessionItems.length > 0 && sessionItems.every((item) => loggedIds.has(item.exerciseId))
  const lang = store.settings.lang

  return (
    <div className="mt-4 flex flex-col gap-4">
      <Card className="bg-accent-soft">
        <p className="inline-flex items-center gap-1 text-sm font-medium">
          <Flame className="h-4 w-4 text-warn" />
          {streak > 0 ? store.tf('streakDays', { n: streak }) : store.t('noStreak')}
        </p>
        {streak > 0 && store.settings.scheduleFrom ? (
          <p className="mt-1 text-sm text-muted">{store.t('includesRest')}</p>
        ) : streak === 0 ? (
          <p className="mt-1 text-sm text-muted">{store.t('noStreakBody')}</p>
        ) : null}
      </Card>

      <DatePager
        label={relativeDay(date, todayISO(), lang, { today: store.t('today'), yesterday: store.t('yesterday') })}
        prevLabel={store.t('prev')}
        nextLabel={store.t('next')}
        onPrev={() => onDate(addDays(date, -1))}
        onNext={() => onDate(addDays(date, 1))}
      />

      <div>
        <SectionLabel>{store.t('schedule')}</SectionLabel>
        <div className="grid grid-cols-7 gap-1">
          {WEEK_ORDER.map((day) => {
            const rest = store.settings.restDays.includes(day)
            const active = weekday(date) === day
            return (
              <button
                key={day}
                type="button"
                onClick={() => void store.toggleRestDay(day)}
                className={cn(
                  'flex flex-col items-center rounded-xl border px-1 py-2 text-[11px] font-medium',
                  active ? 'border-accent' : 'border-line',
                  rest ? 'bg-paper text-muted' : 'bg-pop-soft text-pop',
                )}
              >
                {store.t(DAY_KEYS[day])}
                <span className={cn('mt-1 h-2 w-2 rounded-full', rest ? 'bg-line' : 'bg-pop')} />
              </button>
            )
          })}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-muted">{store.t('tapDays')} {store.t('scheduleNote')}</p>
      </div>

      {sessionItems.length > 0 && planned && (
        <Card>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{store.t('todaySession')}</p>
          <p className="mt-1 font-display text-2xl">{lang === 'ta' ? planned.titleTa : planned.title}</p>
          {planned.note && <p className="mt-1 text-sm text-muted">{planned.note}</p>}
          <ul className="mt-3 flex flex-col gap-2">
            {sessionItems.map((item) => {
              const exercise = store.exercises.find((entry) => entry.id === item.exerciseId)
              return (
                <li key={item.exerciseId}>
                  <p className="font-medium">{exercise ? displayExercise(exercise, lang) : item.exerciseId}</p>
                  <p className="text-sm text-muted">{formatPlanItem(item)}</p>
                  {exercise && <p className="text-xs leading-relaxed text-muted">{exercise.tip}</p>}
                  {exercise && (
                    <div className="mt-1.5">
                      <ExerciseVideoButton exercise={exercise} />
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
          {sessionDone ? (
            <p className="mt-4 text-sm font-medium text-pop">{store.t('alreadyLogged')}</p>
          ) : (
            <Button className="mt-4 w-full" onClick={() => plan && void store.logPlanSession(plan.id, date)}>
              {store.t('logSession')}
            </Button>
          )}
        </Card>
      )}

      {isRest && (
        <Card>
          <p className="font-display text-2xl">{store.t('restDayTitle')}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">{store.t('restDayBody')}</p>
        </Card>
      )}

      {!plan && !isRest && (
        <Card>
          <p className="font-display text-2xl">{store.t('noPlan')}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">{store.t('noPlanBody')}</p>
          <Button className="mt-3" variant="outline" onClick={() => go(pathFor('body', 'workout', 'plans'))}>
            {store.t('plans')}
          </Button>
        </Card>
      )}

      {plan && planned?.rest && !isRest && (
        <Card>
          <p className="font-display text-2xl">{store.t('extraTrain')}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">{store.t('extraTrainBody')}</p>
        </Card>
      )}

      <div className="flex items-center justify-between">
        <SectionLabel>{store.t('workout')}</SectionLabel>
        <Button size="sm" onClick={() => onLog()}>
          {store.t('add')}
        </Button>
      </div>
      {rows.length === 0 ? (
        <Empty title={store.t('emptyWorkout')} body={store.t('workoutEmpty')} />
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted">
            {store.t('burnedToday')} · {burned} {store.t('kcal')}
          </p>
          {rows.map((entry) => (
            <div key={entry.id} className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-card p-3">
              <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onEdit(entry)}>
                <p className="font-medium">{entry.exerciseName}</p>
                <p className="text-sm text-muted">
                  {formatSet(entry)} · {entry.calories} {store.t('kcal')}
                </p>
              </button>
              <button type="button" className="text-sm text-bad" onClick={() => onAskDelete(entry.id)}>
                {store.t('delete')}
              </button>
            </div>
          ))}
        </div>
      )}

      <div>
        <SectionLabel>{store.t('thisWeek')}</SectionLabel>
        <Card>
          <p className="mb-2 text-sm">
            {store.tf('minutesSessions', {
              sessions: weekSessions(chart),
              minutes: chart.reduce((sum, row) => sum + row.minutes, 0),
            })}
          </p>
          {hasChart ? (
            <WorkoutBars data={chart} dark={store.resolvedDark} minutes={store.t('chartMinutes')} sessions={store.t('chartSessions')} />
          ) : (
            <p className="text-sm text-muted">{store.t('chartEmpty')}</p>
          )}
          <p className="mt-2 text-xs text-muted">{store.t('weekMinutesNote')}</p>
        </Card>
      </div>
    </div>
  )
}

function Library({
  onLog,
  onEdit,
  onCreate,
}: {
  onLog: (exerciseId: string) => void
  onEdit: (exercise: Exercise) => void
  onCreate: () => void
}) {
  const store = useStore()
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState<Muscle | 'all'>('all')
  const lang = store.settings.lang
  const list = store.exercises.filter((exercise) => {
    const name = `${exercise.name} ${exercise.nameTa}`.toLowerCase()
    if (query && !name.includes(query.trim().toLowerCase())) return false
    if (muscle !== 'all' && exercise.muscle !== muscle) return false
    return true
  })
  return (
    <div className="mt-4">
      <p className="mb-3 text-sm text-muted">{store.t('libraryLead')}</p>
      <TextField label={store.t('searchLibrary')} value={query} onChange={setQuery} placeholder={store.t('search')} />
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
        <FilterChip active={muscle === 'all'} onClick={() => setMuscle('all')}>
          {store.t('muscleAll')}
        </FilterChip>
        {MUSCLE_ORDER.map((item) => (
          <FilterChip key={item} active={muscle === item} onClick={() => setMuscle(item)}>
            {store.t(muscleKey(item))}
          </FilterChip>
        ))}
      </div>
      <Button className="mt-3" variant="outline" onClick={onCreate}>
        {store.t('addCustom')}
      </Button>
      <div className="mt-3 flex flex-col gap-2">
        {list.length === 0 && <Empty title={store.t('noMatch')} />}
        {list.map((exercise) => (
          <Card key={exercise.id} className="p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium">{displayExercise(exercise, lang)}</p>
                <p className="text-xs text-muted">
                  {store.t(muscleKey(exercise.muscle))} · {exercise.custom ? store.t('yours') : store.t('builtIn')}
                </p>
              </div>
              <Button size="sm" onClick={() => onLog(exercise.id)}>
                {store.t('logThis')}
              </Button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">{exercise.tip}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <ExerciseVideoButton exercise={exercise} />
              {exercise.custom && (
                <button type="button" className="text-sm font-medium text-accent" onClick={() => onEdit(exercise)}>
                  {store.t('edit')}
                </button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

function Plans({ onLogged }: { onLogged: () => void }) {
  const store = useStore()
  const lang = store.settings.lang
  return (
    <div className="mt-4 flex flex-col gap-3">
      <p className="text-sm text-muted">{store.t('plansLead')}</p>
      {PLANS.map((plan) => {
        const active = store.settings.activePlanId === plan.id
        const rest = plan.days.filter((day) => day.rest).length
        return (
          <Card key={plan.id}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-display text-2xl leading-none">{lang === 'ta' ? plan.nameTa : plan.name}</p>
                <p className="mt-1 text-xs text-muted">
                  {lang === 'ta' ? plan.levelTa : plan.level} · {store.tf('restCount', { n: rest })}
                </p>
              </div>
              {active && <span className="rounded-full bg-pop-soft px-2 py-1 text-xs font-semibold text-pop">{store.t('active')}</span>}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">{lang === 'ta' ? plan.blurbTa : plan.blurb}</p>
            <ul className="mt-3 flex flex-col gap-1.5 text-sm">
              {plan.days.map((day) => (
                <li key={day.weekday} className="flex gap-2">
                  <span className="w-10 shrink-0 text-muted">{store.t(DAY_KEYS[day.weekday])}</span>
                  <span>
                    {day.rest ? store.t('rest') : `${lang === 'ta' ? day.titleTa : day.title} · ${day.items.map((item) => nameOf(store.exercises, item.exerciseId, lang) + ' ' + formatPlanItem(item)).join(', ')}`}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-col gap-2">
              {active ? (
                <>
                  <Button onClick={() => void store.logPlanSession(plan.id, todayISO()).then(onLogged)}>{store.t('logSession')}</Button>
                  <Button variant="outline" onClick={() => void store.stopPlan()}>
                    {store.t('stopPlan')}
                  </Button>
                </>
              ) : (
                <Button onClick={() => void store.startPlan(plan.id)}>{store.t('startPlan')}</Button>
              )}
            </div>
          </Card>
        )
      })}
    </div>
  )
}

function WorkoutForm({
  date,
  entry,
  exerciseId,
  onClose,
  onDelete,
}: {
  date: string
  entry: WorkoutEntry | null
  exerciseId?: string
  onClose: () => void
  onDelete: (id: string) => void
}) {
  const store = useStore()
  const preset = store.exercises.find((item) => item.id === (entry?.exerciseId ?? exerciseId))
  const [id, setId] = useState(entry?.exerciseId ?? exerciseId ?? store.exercises[0]?.id ?? '')
  const [when, setWhen] = useState(entry?.date ?? date)
  const [sets, setSets] = useState(entry?.sets ? String(entry.sets) : preset && preset.track !== 'duration' ? '3' : '')
  const [reps, setReps] = useState(entry?.reps ? String(entry.reps) : preset && preset.track !== 'duration' ? '10' : '')
  const [weight, setWeight] = useState(entry?.weightKg ? String(entry.weightKg) : '')
  const [minutes, setMinutes] = useState(entry?.durationMin ? String(entry.durationMin) : preset?.track === 'duration' ? '20' : '')
  const [calories, setCalories] = useState(entry ? String(entry.calories) : '')
  const [touched, setTouched] = useState(Boolean(entry))
  const [note, setNote] = useState(entry?.note ?? '')
  const [error, setError] = useState('')
  const exercise = store.exercises.find((item) => item.id === id)
  const estimate = useMemo(() => {
    if (!exercise) return 0
    return estimateCalories({
      met: exercise.met,
      kcalPerRep: exercise.kcalPerRep,
      sets: parseOptionalNumber(sets),
      reps: parseOptionalNumber(reps),
      durationMin: parseOptionalNumber(minutes),
      bodyWeightKg: store.effectiveBodyWeight,
    })
  }, [exercise, sets, reps, minutes, store.effectiveBodyWeight])
  const shownCalories = touched ? calories : String(estimate)

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (!exercise) {
          setError(store.t('needExercise'))
          return
        }
        const caloriesN = parseNonNegative(calories) ?? estimate
        void store.saveWorkout(
          {
            date: when,
            exerciseId: exercise.id,
            exerciseName: exercise.name,
            muscle: exercise.muscle,
            sets: parseOptionalNumber(sets),
            reps: parseOptionalNumber(reps),
            weightKg: parseOptionalNumber(weight),
            durationMin: parseOptionalNumber(minutes),
            calories: Math.round(caloriesN),
            note,
            planId: entry?.planId ?? null,
          },
          entry?.id,
        )
        onClose()
      }}
    >
      <SelectField label={store.t('pickExercise')} value={id} onChange={(value) => { setId(value); setTouched(false) }}>
        {store.exercises.map((item) => (
          <option key={item.id} value={item.id}>
            {displayExercise(item, store.settings.lang)}
          </option>
        ))}
      </SelectField>
      {exercise && <p className="text-sm leading-relaxed text-muted">{exercise.tip}</p>}
      {exercise && <ExerciseVideoButton exercise={exercise} />}
      <TextField label={store.t('date')} type="date" value={when} onChange={setWhen} />
      <div className="grid grid-cols-2 gap-3">
        <TextField label={store.t('setsLabel')} value={sets} onChange={setSets} inputMode="decimal" />
        <TextField label={store.t('repsLabel')} value={reps} onChange={setReps} inputMode="decimal" />
      </div>
      <TextField label={store.t('addedWeight')} value={weight} onChange={setWeight} inputMode="decimal" hint={store.t('optional')} />
      <TextField label={store.t('minutesLabel')} value={minutes} onChange={setMinutes} inputMode="decimal" hint={store.t('secondsHint')} />
      <TextField
        label={store.t('caloriesLabel')}
        value={shownCalories}
        onChange={(value) => {
          setTouched(true)
          setCalories(value)
        }}
        inputMode="decimal"
        hint={`${store.tf('estimateLive', { n: estimate })} ${store.t('watchHint')}`}
      />
      {error && <FieldError>{error}</FieldError>}
      <TextArea label={store.t('noteOptional')} value={note} onChange={setNote} />
      <Button type="submit" className="w-full">{store.t('save')}</Button>
      {entry && (
        <Button variant="danger" className="w-full" onClick={() => onDelete(entry.id)}>
          {store.t('delete')}
        </Button>
      )}
    </form>
  )
}

function ExerciseForm({
  exercise,
  onClose,
  onDelete,
}: {
  exercise: Exercise | null
  onClose: () => void
  onDelete: (id: string) => void
}) {
  const store = useStore()
  const [name, setName] = useState(exercise?.name ?? '')
  const [muscle, setMuscle] = useState<Muscle>(exercise?.muscle ?? 'full')
  const [tip, setTip] = useState(exercise?.tip ?? '')
  const [track, setTrack] = useState<Track>(exercise?.track ?? 'reps')
  const [met, setMet] = useState(exercise?.met ? String(exercise.met) : '')
  const [perRep, setPerRep] = useState(exercise?.kcalPerRep ? String(exercise.kcalPerRep) : '')
  const [videoUrl, setVideoUrl] = useState(exercise?.videoUrl ?? '')
  const [error, setError] = useState('')
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (!name.trim()) {
          setError(store.t('needName'))
          return
        }
        const metN = parseOptionalNumber(met)
        const repN = parseOptionalNumber(perRep)
        void store.saveExercise(
          {
            id: exercise?.id ?? '',
            name,
            nameTa: name,
            muscle,
            tip,
            track,
            met: metN ?? (track === 'reps' ? undefined : 4),
            kcalPerRep: repN ?? (track === 'duration' ? undefined : 0.4),
            videoUrl: videoUrl.trim() || undefined,
          },
          exercise?.id,
        )
        onClose()
      }}
    >
      <TextField label={store.t('exerciseName')} value={name} onChange={setName} />
      {error && <FieldError>{error}</FieldError>}
      <SelectField label={store.t('muscleGroup')} value={muscle} onChange={(value) => setMuscle(value as Muscle)}>
        {MUSCLE_ORDER.map((item) => (
          <option key={item} value={item}>
            {store.t(muscleKey(item))}
          </option>
        ))}
      </SelectField>
      <TextArea label={store.t('shortTip')} value={tip} onChange={setTip} />
      <TextField label={store.t('videoUrlLabel')} value={videoUrl} onChange={setVideoUrl} placeholder="https://youtu.be/..." hint={store.t('videoUrlHint')} />
      <div>
        <p className="mb-1.5 text-sm font-medium">{store.t('tracking')}</p>
        <Segmented
          label={store.t('tracking')}
          value={track}
          onChange={setTrack}
          options={[
            { value: 'reps', label: store.t('byReps') },
            { value: 'duration', label: store.t('byTime') },
            { value: 'either', label: store.t('either') },
          ]}
        />
      </div>
      <TextField label={store.t('metLabel')} value={met} onChange={setMet} inputMode="decimal" hint={store.t('factorHint')} />
      <TextField label={store.t('perRepLabel')} value={perRep} onChange={setPerRep} inputMode="decimal" />
      <Button type="submit" className="w-full">{store.t('save')}</Button>
      {exercise && (
        <Button variant="danger" className="w-full" onClick={() => onDelete(exercise.id)}>
          {store.t('deleteExercise')}
        </Button>
      )}
    </form>
  )
}

function FilterChip({ active, children, onClick }: { active: boolean; children: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('shrink-0 rounded-full border px-3 py-1.5 text-sm', active ? 'border-accent bg-accent text-accent-fg' : 'border-line bg-card')}
    >
      {children}
    </button>
  )
}

function displayExercise(exercise: Exercise, lang: 'en' | 'ta') {
  return lang === 'ta' ? exercise.nameTa : exercise.name
}

function nameOf(list: Exercise[], id: string, lang: 'en' | 'ta') {
  const exercise = list.find((item) => item.id === id)
  return exercise ? displayExercise(exercise, lang) : id
}

function weekSessions(rows: { sessions: number }[]) {
  return rows.reduce((sum, row) => sum + row.sessions, 0)
}
