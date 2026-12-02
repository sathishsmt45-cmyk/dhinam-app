import { useState } from 'react'
import { WeightLine } from '../../components/Charts'
import { ConfirmDialog, Sheet } from '../../components/Sheet'
import { Button, Card, Empty, FieldError, SectionLabel, TextArea, TextField } from '../../components/ui'
import { weightDelta } from '../../lib/calc'
import { todayISO } from '../../lib/dates'
import { formatDay, shortMonth, trimNum } from '../../lib/format'
import { parseOptionalNumber, parsePositive } from '../../lib/numbers'
import { useStore } from '../../lib/store'
import type { Measurement } from '../../types'

export function Measure() {
  const store = useStore()
  const delta = weightDelta(store.weights)
  const sorted = [...store.weights].sort((a, b) => a.date.localeCompare(b.date))
  const chart = sorted.map((entry) => ({
    label: `${formatDay(entry.date, store.settings.lang).split(' ')[0]} ${shortMonth(entry.date.slice(0, 7), store.settings.lang)}`,
    kg: entry.kg,
  }))
  const [openWeight, setOpenWeight] = useState(false)
  const [measure, setMeasure] = useState<Measurement | 'new' | null>(null)
  const [pending, setPending] = useState<null | { kind: 'weight' | 'measure'; id: string }>(null)
  const goal = store.settings.goalWeightKg
  const latest = delta.latest
  const toGo = latest === null ? null : Math.round((latest - goal) * 10) / 10

  return (
    <div className="mt-4 flex flex-col gap-4">
      <Card>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{store.t('weight')}</p>
        <p className="mt-1 font-display text-4xl nums">{latest === null ? '—' : trimNum(latest)}</p>
        <p className="mt-1 text-sm text-muted">
          {store.t('goal')} {trimNum(goal)} {store.t('kg')}
          {toGo === null ? '' : toGo > 0 ? ` · ${store.tf('aboveGoal', { n: trimNum(toGo) })}` : toGo < 0 ? ` · ${store.tf('belowGoal', { n: trimNum(Math.abs(toGo)) })}` : ` · ${store.t('atGoal')}`}
        </p>
        {delta.delta !== null && (
          <p className="mt-1 text-sm">
            {store.t('sinceLast')}: {delta.delta > 0 ? '+' : ''}
            {trimNum(delta.delta)} {store.t('kg')}
          </p>
        )}
        <Button className="mt-3" onClick={() => setOpenWeight(true)}>
          {store.t('logWeight')}
        </Button>
      </Card>

      <Card>
        <SectionLabel>{store.t('weightTrend')}</SectionLabel>
        {sorted.length >= 2 ? (
          <WeightLine data={chart} goal={goal} dark={store.resolvedDark} goalLabel={store.t('goalLine')} />
        ) : (
          <p className="text-sm text-muted">{sorted.length === 0 ? store.t('emptyWeight') : store.t('noChartWeight')}</p>
        )}
      </Card>

      {sorted.length > 0 && (
        <div className="flex flex-col gap-2">
          <SectionLabel>{store.t('history')}</SectionLabel>
          {[...sorted].reverse().slice(0, 8).map((entry) => (
            <div key={entry.id} className="flex items-center justify-between rounded-2xl border border-line bg-card px-3 py-3">
              <div>
                <p className="font-medium nums">{trimNum(entry.kg)} {store.t('kg')}</p>
                <p className="text-xs text-muted">{formatDay(entry.date, store.settings.lang)}</p>
              </div>
              <button type="button" className="text-sm text-bad" onClick={() => setPending({ kind: 'weight', id: entry.id })}>
                {store.t('delete')}
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <SectionLabel>{store.t('measurements')}</SectionLabel>
          <p className="-mt-1 mb-2 text-sm text-muted">{store.t('measureLead')}</p>
        </div>
        <Button size="sm" onClick={() => setMeasure('new')}>
          {store.t('add')}
        </Button>
      </div>
      {store.measurements.length === 0 && <Empty title={store.t('emptyMeasure')} />}
      <div className="flex flex-col gap-2">
        {[...store.measurements].sort((a, b) => b.date.localeCompare(a.date)).map((entry) => (
          <button key={entry.id} type="button" onClick={() => setMeasure(entry)} className="rounded-2xl border border-line bg-card p-3 text-left">
            <p className="text-sm text-muted">{formatDay(entry.date, store.settings.lang)}</p>
            <p className="mt-1 text-sm">
              {[
                entry.waist && `${store.t('waist')} ${trimNum(entry.waist)}`,
                entry.chest && `${store.t('chestSize')} ${trimNum(entry.chest)}`,
                entry.hips && `${store.t('hips')} ${trimNum(entry.hips)}`,
                entry.arm && `${store.t('arm')} ${trimNum(entry.arm)}`,
                entry.thigh && `${store.t('thigh')} ${trimNum(entry.thigh)}`,
              ].filter(Boolean).join(' · ')}
            </p>
          </button>
        ))}
      </div>

      <Sheet open={openWeight} title={store.t('logWeight')} onClose={() => setOpenWeight(false)}>
        <WeightForm onClose={() => setOpenWeight(false)} />
      </Sheet>
      <Sheet open={measure !== null} title={store.t('measurements')} onClose={() => setMeasure(null)}>
        {measure && (
          <MeasureForm
            entry={measure === 'new' ? null : measure}
            onClose={() => setMeasure(null)}
            onDelete={(id) => {
              setMeasure(null)
              setPending({ kind: 'measure', id })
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
          if (pending.kind === 'weight') void store.deleteWeight(pending.id)
          else void store.deleteMeasurement(pending.id)
          setPending(null)
        }}
      />
    </div>
  )
}

function WeightForm({ onClose }: { onClose: () => void }) {
  const store = useStore()
  const [date, setDate] = useState(todayISO())
  const [kg, setKg] = useState('')
  const [error, setError] = useState('')
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        const value = parsePositive(kg)
        if (value === null || value < 25 || value > 300) {
          setError(store.t('needWeight'))
          return
        }
        void store.saveWeight(date, value)
        onClose()
      }}
    >
      <TextField label={store.t('date')} type="date" value={date} onChange={setDate} />
      <TextField label={store.t('weight')} value={kg} onChange={setKg} inputMode="decimal" hint={store.t('kg')} />
      {error && <FieldError>{error}</FieldError>}
      <Button type="submit" className="w-full">{store.t('saveWeight')}</Button>
    </form>
  )
}

function MeasureForm({ entry, onClose, onDelete }: { entry: Measurement | null; onClose: () => void; onDelete: (id: string) => void }) {
  const store = useStore()
  const [date, setDate] = useState(entry?.date ?? todayISO())
  const [waist, setWaist] = useState(num(entry?.waist))
  const [chest, setChest] = useState(num(entry?.chest))
  const [hips, setHips] = useState(num(entry?.hips))
  const [arm, setArm] = useState(num(entry?.arm))
  const [thigh, setThigh] = useState(num(entry?.thigh))
  const [note, setNote] = useState(entry?.note ?? '')
  const [error, setError] = useState('')
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        const draft = {
          date,
          waist: parseOptionalNumber(waist),
          chest: parseOptionalNumber(chest),
          hips: parseOptionalNumber(hips),
          arm: parseOptionalNumber(arm),
          thigh: parseOptionalNumber(thigh),
          note,
        }
        if ([draft.waist, draft.chest, draft.hips, draft.arm, draft.thigh].every((value) => value === null)) {
          setError(store.t('needOneMeasure'))
          return
        }
        void store.saveMeasurement(draft, entry?.id)
        onClose()
      }}
    >
      <TextField label={store.t('date')} type="date" value={date} onChange={setDate} />
      <TextField label={store.t('waist')} value={waist} onChange={setWaist} inputMode="decimal" hint={store.t('cm')} />
      <TextField label={store.t('chestSize')} value={chest} onChange={setChest} inputMode="decimal" />
      <TextField label={store.t('hips')} value={hips} onChange={setHips} inputMode="decimal" />
      <TextField label={store.t('arm')} value={arm} onChange={setArm} inputMode="decimal" />
      <TextField label={store.t('thigh')} value={thigh} onChange={setThigh} inputMode="decimal" />
      {error && <FieldError>{error}</FieldError>}
      <TextArea label={store.t('noteOptional')} value={note} onChange={setNote} />
      <Button type="submit" className="w-full">{store.t('saveMeasure')}</Button>
      {entry && (
        <Button variant="danger" className="w-full" onClick={() => onDelete(entry.id)}>
          {store.t('delete')}
        </Button>
      )}
    </form>
  )
}

function num(value: number | null | undefined): string {
  return value === null || value === undefined ? '' : String(value)
}
