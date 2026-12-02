import { useState } from 'react'
import { Button, Card, SectionLabel, TextField } from '../../components/ui'
import { workoutWeek } from '../../lib/calc'
import { lastDays, todayISO } from '../../lib/dates'
import { waterText } from '../../lib/format'
import { parseNonNegative } from '../../lib/numbers'
import { stepsOn, useStore, waterOn } from '../../lib/store'
import { weightDelta } from '../../lib/calc'
import { trimNum } from '../../lib/format'

export function Activity() {
  const store = useStore()
  const today = todayISO()
  const steps = stepsOn(store.steps, today)
  const water = waterOn(store.water, today)
  const [stepInput, setStepInput] = useState(steps ? String(steps) : '')
  const [waterInput, setWaterInput] = useState('')
  const days = lastDays(today, 7)
  const stepVals = days.map((date) => stepsOn(store.steps, date))
  const waterVals = days.map((date) => waterOn(store.water, date))
  const loggedSteps = stepVals.filter((value) => value > 0)
  const avgSteps = loggedSteps.length ? Math.round(loggedSteps.reduce((sum, value) => sum + value, 0) / loggedSteps.length) : 0
  const avgWater = Math.round(waterVals.reduce((sum, value) => sum + value, 0) / 7)
  const week = workoutWeek(today, store.workouts)
  const sessions = week.reduce((sum, row) => sum + row.sessions, 0)
  const minutes = Math.round(week.reduce((sum, row) => sum + row.minutes, 0))
  const delta = weightDelta(store.weights)

  return (
    <div className="mt-4 flex flex-col gap-4">
      <Card>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{store.t('steps')}</p>
        <p className="mt-1 font-display text-4xl nums">{steps.toLocaleString('en-IN')}</p>
        <p className="mt-1 text-sm text-muted">{store.tf('stepsOf', { value: steps.toLocaleString('en-IN'), goal: store.settings.stepGoal.toLocaleString('en-IN') })}</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-teal" style={{ width: `${Math.min(100, (steps / store.settings.stepGoal) * 100)}%` }} />
        </div>
        <p className="mt-3 text-sm text-muted">{store.t('stepsLead')}</p>
        <div className="mt-3 flex gap-2">
          <TextField label={store.t('setTotal')} value={stepInput} onChange={setStepInput} inputMode="numeric" />
        </div>
        <div className="mt-3 flex gap-2">
          <Button
            className="flex-1"
            onClick={() => {
              const value = parseNonNegative(stepInput)
              if (value === null) return
              void store.setSteps(today, Math.round(value))
            }}
          >
            {store.t('saveSteps')}
          </Button>
          <Button variant="outline" onClick={() => void store.setSteps(today, steps + 1000).then(() => setStepInput(String(steps + 1000)))}>
            {store.t('add1000')}
          </Button>
        </div>
      </Card>

      <Card>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{store.t('water')}</p>
        <p className="mt-1 font-display text-4xl nums">{waterText(water)}</p>
        <p className="mt-1 text-sm text-muted">{store.tf('waterOf', { value: waterText(water), goal: waterText(store.settings.waterGoalMl) })}</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-teal" style={{ width: `${Math.min(100, (water / store.settings.waterGoalMl) * 100)}%` }} />
        </div>
        <p className="mt-3 text-sm text-muted">{store.t('waterLead')}</p>
        <div className="mt-3 flex gap-2">
          <Button variant="teal" className="flex-1" onClick={() => void store.addWaterMl(today, 250)}>{store.t('add250')}</Button>
          <Button variant="outline" className="flex-1" onClick={() => void store.addWaterMl(today, 500)}>{store.t('add500')}</Button>
        </div>
        <div className="mt-3 flex gap-2">
          <div className="flex-1">
            <TextField label={store.t('setExact')} value={waterInput} onChange={setWaterInput} inputMode="numeric" />
          </div>
          <Button
            className="mt-7"
            variant="outline"
            onClick={() => {
              const value = parseNonNegative(waterInput)
              if (value === null) return
              void store.setWaterMl(today, value)
              setWaterInput('')
            }}
          >
            {store.t('save')}
          </Button>
        </div>
      </Card>

      <div>
        <SectionLabel>{store.t('weekProgress')}</SectionLabel>
        <div className="grid grid-cols-2 gap-2">
          <Mini label={store.t('sessions')} value={String(sessions)} />
          <Mini label={store.t('minutes')} value={String(minutes)} />
          <Mini label={store.t('avgSteps')} value={avgSteps.toLocaleString('en-IN')} />
          <Mini label={store.t('avgWater')} value={waterText(avgWater)} />
        </div>
        <Card className="mt-2">
          <p className="text-sm text-muted">{store.t('weightChange')}</p>
          <p className="mt-1 font-display text-2xl nums">
            {delta.delta === null ? store.t('noChange') : `${delta.delta > 0 ? '+' : ''}${trimNum(delta.delta)} ${store.t('kg')}`}
          </p>
        </Card>
      </div>
    </div>
  )
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-display text-2xl nums">{value}</p>
    </div>
  )
}
