import { useState } from 'react'
import { SleepBars } from '../../components/Charts'
import { SubHeader } from '../../components/SubHeader'
import { ConfirmDialog, Sheet } from '../../components/Sheet'
import { Button, Card, Empty, SectionLabel, TextField } from '../../components/ui'
import { cn } from '../../lib/cn'
import { addDays, todayISO } from '../../lib/dates'
import { SLEEP_GOAL_HOURS, sleepHours, type SleepLog } from '../../lib/extra'
import { formatDay, shortWeekday } from '../../lib/format'
import { useX } from '../../lib/i18nExtra'
import { uid } from '../../lib/id'
import { useStore } from '../../lib/store'

export function Sleep() {
  const store = useStore()
  const x = useX()
  const today = todayISO()
  const [editor, setEditor] = useState<SleepLog | 'new' | null>(null)
  const [pending, setPending] = useState<string | null>(null)
  const logs = [...store.extra.sleep].sort((a, b) => b.date.localeCompare(a.date))
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const byDate = new Map(store.extra.sleep.map((s) => [s.date, s.hours]))
  const chart = days.map((d) => ({ label: shortWeekday(d, store.settings.lang), hours: byDate.get(d) ?? 0 }))
  const logged = days.map((d) => byDate.get(d)).filter((h): h is number => h !== undefined)
  const avg = logged.length ? logged.reduce((a, b) => a + b, 0) / logged.length : 0
  const last = logs[0]
  const debt = Math.max(0, SLEEP_GOAL_HOURS - avg)

  return (
    <div>
      <SubHeader title={x('sleep')} subtitle={x('sleepLead')} />
      <div className="mb-3 grid grid-cols-3 gap-2">
        <Stat label={x('lastNight')} value={last ? `${last.hours}h` : '—'} />
        <Stat label={x('avg7')} value={logged.length ? `${avg.toFixed(1)}h` : '—'} />
        <Stat label={x('sleepGap')} value={logged.length ? `${debt.toFixed(1)}h` : '—'} />
      </div>
      <Button className="mb-4 w-full" onClick={() => setEditor('new')}>
        {x('logSleep')}
      </Button>

      <SectionLabel>{x('thisWeek')}</SectionLabel>
      <Card className="mb-4">
        <SleepBars data={chart} dark={store.resolvedDark} goal={SLEEP_GOAL_HOURS} goalLabel={x('goalH', { n: SLEEP_GOAL_HOURS })} />
      </Card>

      <SectionLabel>{x('history')}</SectionLabel>
      {logs.length === 0 ? (
        <Empty title={x('noSleep')} body={x('noSleepBody')} />
      ) : (
        <div className="flex flex-col gap-2">
          {logs.slice(0, 30).map((s) => (
            <button key={s.id} type="button" className="text-left" onClick={() => setEditor(s)}>
              <Card className="flex items-center justify-between p-3">
                <div>
                  <p className="font-medium">{formatDay(s.date, store.settings.lang)}</p>
                  <p className="text-xs text-muted">{s.bed} → {s.wake}</p>
                </div>
                <p className={cn('font-display text-xl nums', s.hours >= 7 ? 'text-good' : s.hours >= 6 ? 'text-warn' : 'text-bad')}>{s.hours}h</p>
              </Card>
            </button>
          ))}
        </div>
      )}

      <Sheet open={editor !== null} title={x('logSleep')} onClose={() => setEditor(null)}>
        {editor && (
          <SleepForm
            log={editor === 'new' ? null : editor}
            onClose={() => setEditor(null)}
            onDelete={(id) => {
              setEditor(null)
              setPending(id)
            }}
          />
        )}
      </Sheet>
      <ConfirmDialog
        open={pending !== null}
        title={x('deleteSleep')}
        body={x('deleteSleepBody')}
        confirmLabel={store.t('delete')}
        cancelLabel={store.t('cancel')}
        danger
        onClose={() => setPending(null)}
        onConfirm={() => {
          if (pending) void store.saveExtra({ sleep: store.extra.sleep.filter((s) => s.id !== pending) }, store.t('deleted'))
          setPending(null)
        }}
      />
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{label}</p>
      <p className="mt-1 font-display text-xl nums text-accent">{value}</p>
    </div>
  )
}

function SleepForm({ log, onClose, onDelete }: { log: SleepLog | null; onClose: () => void; onDelete: (id: string) => void }) {
  const store = useStore()
  const x = useX()
  const [date, setDate] = useState(log?.date ?? todayISO())
  const [bed, setBed] = useState(log?.bed ?? '23:00')
  const [wake, setWake] = useState(log?.wake ?? '06:00')
  const hours = sleepHours(bed, wake)
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        // One entry per wake-up date.
        const rest = store.extra.sleep.filter((s) => s.id !== log?.id && s.date !== date)
        void store.saveExtra({ sleep: [...rest, { id: log?.id ?? uid(), date, bed, wake, hours }] }, store.t('saved'))
        onClose()
      }}
    >
      <TextField label={x('wakeDate')} type="date" value={date} onChange={setDate} />
      <div className="grid grid-cols-2 gap-3">
        <TextField label={x('bedtime')} type="time" value={bed} onChange={setBed} />
        <TextField label={x('wakeTime')} type="time" value={wake} onChange={setWake} />
      </div>
      <p className="rounded-xl bg-accent-soft/60 p-3 text-center font-display text-2xl nums">{hours}h</p>
      <Button type="submit" className="w-full">{store.t('save')}</Button>
      {log && (
        <Button variant="danger" className="w-full" onClick={() => onDelete(log.id)}>
          {x('deleteSleep')}
        </Button>
      )}
    </form>
  )
}
