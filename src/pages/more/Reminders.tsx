import { useState } from 'react'
import { SubHeader } from '../../components/SubHeader'
import { Button, Card, SectionLabel, SelectField, SwitchField, TextField } from '../../components/ui'
import type { ReminderSettings } from '../../lib/extra'
import { useX } from '../../lib/i18nExtra'
import { notificationsSupported, showSystemNotification } from '../../lib/reminders'
import { useStore } from '../../lib/store'

export function Reminders() {
  const store = useStore()
  const x = useX()
  const r = store.extra.reminders
  const [perm, setPerm] = useState<NotificationPermission | 'unsupported'>(() => (notificationsSupported() ? Notification.permission : 'unsupported'))
  const set = (patch: Partial<ReminderSettings>) => void store.saveExtra({ reminders: { ...r, ...patch } })

  const ask = async () => {
    if (!notificationsSupported()) return
    setPerm(await Notification.requestPermission())
  }
  const test = async () => {
    const ok = await showSystemNotification(x('testTitle'), x('testBody'))
    store.showFlash(ok ? x('testSent') : x('testInApp'))
  }

  return (
    <div>
      <SubHeader title={x('reminders')} subtitle={x('remindersLead')} />
      <Card className="mb-4 flex flex-col gap-3">
        <p className="text-sm leading-relaxed">{x('remindersHonest')}</p>
        <p className="text-sm font-medium">
          {perm === 'granted' ? x('permGranted') : perm === 'denied' ? x('permDenied') : perm === 'unsupported' ? x('permUnsupported') : x('permAsk')}
        </p>
        <div className="flex flex-wrap gap-2">
          {perm === 'default' && <Button size="sm" onClick={() => void ask()}>{x('allowNotifications')}</Button>}
          <Button size="sm" variant="outline" onClick={() => void test()}>{x('sendTest')}</Button>
        </div>
      </Card>

      <SectionLabel>{x('remindersTitle')}</SectionLabel>
      <div className="flex flex-col gap-3">
        <Card className="flex flex-col gap-3">
          <SwitchField label={store.t('water')} hint={x('remWaterHint')} checked={r.water.on} onCheckedChange={(on) => set({ water: { ...r.water, on } })} />
          {r.water.on && (
            <SelectField label={x('every')} value={String(r.water.everyHours)} onChange={(v) => set({ water: { ...r.water, everyHours: Number(v) } })}>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>{x('everyHours', { n })}</option>
              ))}
            </SelectField>
          )}
        </Card>
        <Card className="flex flex-col gap-3">
          <SwitchField label={x('workoutRem')} hint={x('remWorkoutHint')} checked={r.workout.on} onCheckedChange={(on) => set({ workout: { ...r.workout, on } })} />
          {r.workout.on && <TextField label={x('atTime')} type="time" value={r.workout.time} onChange={(time) => time && set({ workout: { ...r.workout, time } })} />}
        </Card>
        <Card className="flex flex-col gap-3">
          <SwitchField label={store.t('tasks')} hint={x('remTasksHint')} checked={r.tasks.on} onCheckedChange={(on) => set({ tasks: { ...r.tasks, on } })} />
          {r.tasks.on && <TextField label={x('atTime')} type="time" value={r.tasks.time} onChange={(time) => time && set({ tasks: { ...r.tasks, time } })} />}
        </Card>
        <Card className="flex flex-col gap-3">
          <SwitchField label={x('english')} hint={x('remEnglishHint')} checked={r.english.on} onCheckedChange={(on) => set({ english: { ...r.english, on } })} />
          {r.english.on && <TextField label={x('atTime')} type="time" value={r.english.time} onChange={(time) => time && set({ english: { ...r.english, time } })} />}
        </Card>
        <Card className="flex flex-col gap-3">
          <SwitchField label={x('sleepRem')} hint={x('remSleepHint')} checked={r.sleep.on} onCheckedChange={(on) => set({ sleep: { ...r.sleep, on } })} />
          {r.sleep.on && <TextField label={x('atTime')} type="time" value={r.sleep.time} onChange={(time) => time && set({ sleep: { ...r.sleep, time } })} />}
        </Card>
        <Card className="flex flex-col gap-3">
          <SwitchField label={x('debtRem')} hint={x('remDebtHint')} checked={r.debt.on} onCheckedChange={(on) => set({ debt: { ...r.debt, on } })} />
          {r.debt.on && (
            <SelectField label={x('daysBefore')} value={String(r.debt.daysBefore)} onChange={(v) => set({ debt: { ...r.debt, daysBefore: Number(v) } })}>
              {[0, 1, 2, 3, 5, 7].map((n) => (
                <option key={n} value={n}>{x('daysBeforeN', { n })}</option>
              ))}
            </SelectField>
          )}
        </Card>
      </div>
    </div>
  )
}
