import { useState } from 'react'
import { DailyBars } from '../../components/Charts'
import { SubHeader } from '../../components/SubHeader'
import { Button, Card, SectionLabel } from '../../components/ui'
import { entryMinutes } from '../../lib/calc'
import { addDays, todayISO } from '../../lib/dates'
import { weekRange } from '../../lib/extra'
import { formatDay, inr, shortWeekday, trimNum } from '../../lib/format'
import { useX } from '../../lib/i18nExtra'
import { stepsOn, useStore, waterOn } from '../../lib/store'

export function Report() {
  const store = useStore()
  const x = useX()
  const lang = store.settings.lang
  const [offset, setOffset] = useState(0)
  const end = addDays(todayISO(), -7 * offset)
  const days = weekRange(end)
  const inRange = (date: string) => date >= days[0]! && date <= days[6]!

  const tx = store.transactions.filter((t) => inRange(t.date))
  const income = tx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const expense = tx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const byCat = new Map<string, number>()
  for (const t of tx) if (t.type === 'expense') byCat.set(t.categoryName, (byCat.get(t.categoryName) ?? 0) + t.amount)
  const top = [...byCat.entries()].sort((a, b) => b[1] - a[1])[0]
  const spendDaily = days.map((d) => ({
    label: shortWeekday(d, lang),
    value: tx.filter((t) => t.type === 'expense' && t.date === d).reduce((s, t) => s + t.amount, 0),
  }))

  const workouts = store.workouts.filter((w) => inRange(w.date))
  const workoutDays = new Set(workouts.map((w) => w.date)).size
  const minutes = Math.round(workouts.reduce((s, w) => s + entryMinutes(w), 0))
  const kcal = Math.round(workouts.reduce((s, w) => s + w.calories, 0))

  const tasksDone =
    store.tasks.filter((t) => !t.recurring && t.completedOn && inRange(t.completedOn)).length +
    store.habitLogs.filter((h) => inRange(h.date)).length

  const sleeps = store.extra.sleep.filter((s) => inRange(s.date))
  const sleepAvg = sleeps.length ? sleeps.reduce((s, r) => s + r.hours, 0) / sleeps.length : 0
  const waters = days.map((d) => waterOn(store.water, d))
  const waterAvg = Math.round(waters.reduce((a, b) => a + b, 0) / 7)
  const waterMet = waters.filter((w) => w >= store.settings.waterGoalMl).length
  const stepsAvg = Math.round(days.map((d) => stepsOn(store.steps, d)).reduce((a, b) => a + b, 0) / 7)
  const english = store.extra.english.filter((e) => inRange(e.date) && e.spokenDone).length
  const trades = store.extra.trades.filter((t) => inRange(t.date))
  const tradePnl = trades.reduce((s, t) => s + t.pnl, 0)

  const text = [
    `${x('report')}: ${formatDay(days[0]!, lang)} – ${formatDay(days[6]!, lang)}`,
    `${store.t('income')}: ${inr(income)}`,
    `${store.t('expense')}: ${inr(expense)}`,
    `${store.t('savings')}: ${inr(income - expense)}`,
    `${x('workoutDays')}: ${workoutDays}/7 (${minutes} min, ${kcal} kcal)`,
    `${x('tasksDone')}: ${tasksDone}`,
    `${x('sleep')}: ${sleeps.length ? sleepAvg.toFixed(1) + 'h' : '—'}`,
    `${store.t('water')}: ${trimNum(waterAvg)} ml (${waterMet}/7)`,
  ].join('\n')

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: x('report'), text })
      else {
        await navigator.clipboard.writeText(text)
        store.showFlash(store.t('saved'))
      }
    } catch {
      /* cancelled */
    }
  }

  return (
    <div>
      <SubHeader title={x('report')} subtitle={x('reportLead')} />
      <div className="mb-3 flex items-center justify-between gap-2">
        <Button size="sm" variant="outline" onClick={() => setOffset(offset + 1)}>{store.t('prev')}</Button>
        <p className="text-sm font-medium">{formatDay(days[0]!, lang)} – {formatDay(days[6]!, lang)}</p>
        <Button size="sm" variant="outline" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - 1))}>{store.t('next')}</Button>
      </div>

      <SectionLabel>{store.t('money')}</SectionLabel>
      <Card className="mb-4">
        <div className="grid grid-cols-3 gap-2 text-center">
          <Metric label={store.t('income')} value={inr(income)} tone="text-good" />
          <Metric label={store.t('expense')} value={inr(expense)} tone="text-accent" />
          <Metric label={income - expense >= 0 ? store.t('savings') : store.t('overspent')} value={inr(income - expense)} tone={income - expense >= 0 ? 'text-good' : 'text-bad'} />
        </div>
        {top && <p className="mt-3 text-sm text-muted">{x('topSpend', { name: top[0], amount: inr(top[1]) })}</p>}
        <div className="mt-2">
          <DailyBars data={spendDaily} dark={store.resolvedDark} name={store.t('expense')} />
        </div>
      </Card>

      <SectionLabel>{x('habitsAndHealth')}</SectionLabel>
      <div className="mb-4 grid grid-cols-2 gap-2">
        <Tile label={x('workoutDays')} value={`${workoutDays}/7`} sub={`${minutes} min · ${kcal} kcal`} />
        <Tile label={x('tasksDone')} value={String(tasksDone)} sub={x('tasksDoneSub')} />
        <Tile label={x('sleep')} value={sleeps.length ? `${sleepAvg.toFixed(1)}h` : '—'} sub={x('avgPerNight')} />
        <Tile label={store.t('water')} value={`${trimNum(waterAvg)} ml`} sub={x('goalDays', { n: waterMet })} />
        <Tile label={x('steps')} value={trimNum(stepsAvg)} sub={x('avgPerDay')} />
        <Tile label={x('english')} value={`${english}/7`} sub={x('daysSpoken')} />
      </div>
      {trades.length > 0 && (
        <Card className="mb-4 text-sm">
          {x('tradingWeek', { n: trades.length, pnl: inr(tradePnl) })}
        </Card>
      )}
      <Button className="w-full" variant="outline" onClick={() => void share()}>
        {x('shareSummary')}
      </Button>
    </div>
  )
}

function Metric({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{label}</p>
      <p className={`mt-1 font-display text-lg nums ${tone}`}>{value}</p>
    </div>
  )
}

function Tile({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{label}</p>
      <p className="mt-1 font-display text-2xl nums">{value}</p>
      <p className="text-xs text-muted">{sub}</p>
    </div>
  )
}
