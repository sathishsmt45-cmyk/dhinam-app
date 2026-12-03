import { useMemo, useState } from 'react'
import { EquityChart } from '../../components/Charts'
import { ConfirmDialog, Sheet } from '../../components/Sheet'
import { Button, Card, Empty, FieldError, SectionLabel, Segmented, TextArea, TextField } from '../../components/ui'
import { cn } from '../../lib/cn'
import { monthKey, todayISO } from '../../lib/dates'
import { equityCurve, tradeStats, type Trade } from '../../lib/extra'
import { formatDay, inr } from '../../lib/format'
import { useX } from '../../lib/i18nExtra'
import { uid } from '../../lib/id'
import { parseOptionalNumber } from '../../lib/numbers'
import { useStore } from '../../lib/store'
import { SubHeader } from '../../components/SubHeader'

type Range = 'month' | 'all'

export function Trading() {
  const store = useStore()
  const x = useX()
  const [range, setRange] = useState<Range>('month')
  const [editor, setEditor] = useState<Trade | 'new' | null>(null)
  const [pending, setPending] = useState<string | null>(null)
  const month = monthKey(todayISO())
  const trades = useMemo(
    () =>
      store.extra.trades
        .filter((t) => (range === 'all' ? true : t.date.startsWith(month)))
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
    [store.extra.trades, range, month],
  )
  const stats = tradeStats(trades)
  const curve = equityCurve(trades)

  return (
    <div>
      <SubHeader title={x('trading')} subtitle={x('tradingLead')} />
      <div className="mb-3 flex items-center gap-2">
        <div className="flex-1">
          <Segmented
            label={x('trading')}
            value={range}
            onChange={setRange}
            options={[
              { value: 'month', label: x('thisMonth') },
              { value: 'all', label: x('allTime') },
            ]}
          />
        </div>
        <Button size="sm" onClick={() => setEditor('new')}>
          {store.t('add')}
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Stat label={x('totalPnl')} value={inr(stats.total)} tone={stats.total >= 0 ? 'text-good' : 'text-bad'} />
        <Stat label={x('winRate')} value={`${stats.winRate}%`} tone="text-accent" />
        <Stat label={x('trades')} value={String(stats.count)} tone="text-ink" />
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        <Stat label={x('avgWin')} value={inr(stats.avgWin)} tone="text-good" />
        <Stat label={x('avgLoss')} value={inr(stats.avgLoss)} tone="text-bad" />
        <Stat label={x('profitFactor')} value={stats.profitFactor === null ? '—' : stats.profitFactor.toFixed(2)} tone="text-ink" />
      </div>

      <SectionLabel>{x('equityCurve')}</SectionLabel>
      <Card className="mb-4">
        {curve.length >= 2 ? <EquityChart data={curve} dark={store.resolvedDark} label={x('totalPnl')} /> : <p className="text-sm text-muted">{x('needTwoTrades')}</p>}
      </Card>

      <SectionLabel>{x('journal')}</SectionLabel>
      {trades.length === 0 ? (
        <Empty title={x('noTrades')} body={x('noTradesBody')} action={<Button onClick={() => setEditor('new')}>{x('addTrade')}</Button>} />
      ) : (
        <div className="flex flex-col gap-2">
          {trades.map((t) => (
            <button key={t.id} type="button" className="text-left" onClick={() => setEditor(t)}>
              <Card className="p-3">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-medium">
                    {t.instrument} <span className="text-xs font-normal uppercase text-muted">{t.side === 'buy' ? x('buy') : x('sell')}</span>
                  </p>
                  <p className={cn('font-display text-xl nums', t.pnl >= 0 ? 'text-good' : 'text-bad')}>{t.pnl >= 0 ? '+' : ''}{inr(t.pnl)}</p>
                </div>
                <p className="text-xs text-muted">
                  {formatDay(t.date, store.settings.lang)}
                  {t.entry !== null && t.exit !== null ? ` · ${t.entry} → ${t.exit}` : ''}
                </p>
                {t.reason && <p className="mt-1 text-sm">{t.reason}</p>}
                {t.notes && <p className="mt-0.5 text-sm text-muted">{t.notes}</p>}
              </Card>
            </button>
          ))}
        </div>
      )}

      <Sheet open={editor !== null} title={editor && editor !== 'new' ? x('editTrade') : x('addTrade')} onClose={() => setEditor(null)}>
        {editor && (
          <TradeForm
            trade={editor === 'new' ? null : editor}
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
        title={x('deleteTrade')}
        body={x('deleteTradeBody')}
        confirmLabel={store.t('delete')}
        cancelLabel={store.t('cancel')}
        danger
        onClose={() => setPending(null)}
        onConfirm={() => {
          if (pending) void store.saveExtra({ trades: store.extra.trades.filter((t) => t.id !== pending) }, store.t('deleted'))
          setPending(null)
        }}
      />
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{label}</p>
      <p className={cn('mt-1 font-display text-xl nums', tone)}>{value}</p>
    </div>
  )
}

function TradeForm({ trade, onClose, onDelete }: { trade: Trade | null; onClose: () => void; onDelete: (id: string) => void }) {
  const store = useStore()
  const x = useX()
  const [date, setDate] = useState(trade?.date ?? todayISO())
  const [instrument, setInstrument] = useState(trade?.instrument ?? '')
  const [side, setSide] = useState<'buy' | 'sell'>(trade?.side ?? 'buy')
  const [entry, setEntry] = useState(trade?.entry !== null && trade?.entry !== undefined ? String(trade.entry) : '')
  const [exit, setExit] = useState(trade?.exit !== null && trade?.exit !== undefined ? String(trade.exit) : '')
  const [pnl, setPnl] = useState(trade ? String(trade.pnl) : '')
  const [reason, setReason] = useState(trade?.reason ?? '')
  const [notes, setNotes] = useState(trade?.notes ?? '')
  const [error, setError] = useState('')
  const seen = [...new Set(store.extra.trades.map((t) => t.instrument))].slice(0, 12)
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        const pnlN = parseOptionalNumber(pnl)
        if (!instrument.trim()) return setError(x('needInstrument'))
        if (pnlN === null) return setError(x('needPnl'))
        const row: Trade = {
          id: trade?.id ?? uid(),
          date,
          instrument: instrument.trim().toUpperCase(),
          side,
          entry: parseOptionalNumber(entry),
          exit: parseOptionalNumber(exit),
          pnl: pnlN,
          reason: reason.trim(),
          notes: notes.trim(),
          createdAt: trade?.createdAt ?? new Date().toISOString(),
        }
        const trades = trade ? store.extra.trades.map((t) => (t.id === trade.id ? row : t)) : [...store.extra.trades, row]
        void store.saveExtra({ trades }, store.t('saved'))
        onClose()
      }}
    >
      <TextField label={store.t('date')} type="date" value={date} onChange={setDate} />
      <TextField label={x('instrument')} value={instrument} onChange={setInstrument} placeholder="XAUUSD, EURUSD, NIFTY…" />
      {seen.length > 0 && (
        <div className="-mt-1 flex flex-wrap gap-1.5">
          {seen.map((name) => (
            <button key={name} type="button" className="rounded-full border border-line bg-paper px-2.5 py-1 text-xs" onClick={() => setInstrument(name)}>
              {name}
            </button>
          ))}
        </div>
      )}
      <Segmented
        label={x('direction')}
        value={side}
        onChange={setSide}
        options={[
          { value: 'buy', label: x('buy') },
          { value: 'sell', label: x('sell') },
        ]}
      />
      <div className="grid grid-cols-2 gap-3">
        <TextField label={x('entry')} value={entry} onChange={setEntry} inputMode="decimal" />
        <TextField label={x('exit')} value={exit} onChange={setExit} inputMode="decimal" />
      </div>
      <TextField label={x('pnl')} value={pnl} onChange={setPnl} inputMode="decimal" hint={x('pnlHint')} />
      <TextField label={x('reason')} value={reason} onChange={setReason} placeholder={x('reasonPh')} />
      <TextArea label={store.t('note')} value={notes} onChange={setNotes} />
      {error && <FieldError>{error}</FieldError>}
      <Button type="submit" className="w-full">{store.t('save')}</Button>
      {trade && (
        <Button variant="danger" className="w-full" onClick={() => onDelete(trade.id)}>
          {x('deleteTrade')}
        </Button>
      )}
    </form>
  )
}
