import { useState } from 'react'
import { BudgetCard } from '../components/BudgetCard'
import { MoneyBars, SpendPie } from '../components/Charts'
import { DebtInsights } from '../components/DebtInsights'
import { useX } from '../lib/i18nExtra'
import { ConfirmDialog, Sheet } from '../components/Sheet'
import {
  Bar,
  Button,
  Card,
  DatePager,
  Empty,
  FieldError,
  PageHeader,
  SectionLabel,
  Segmented,
  SelectField,
  SwitchField,
  TextArea,
  TextField,
} from '../components/ui'
import { debtSummary, expenseByCategory, monthSeries, monthTotals } from '../lib/calc'
import { monthKey, todayISO } from '../lib/dates'
import { formatDay, formatMonth, inr, shortMonth } from '../lib/format'
import { useStore } from '../lib/store'
import { parseOptionalNumber, parsePositive } from '../lib/numbers'
import type { Debt, Transaction, TxType } from '../types'

type Filter = 'all' | 'income' | 'expense'

export function Money() {
  const store = useStore()
  const x = useX()
  const today = todayISO()
  const [month, setMonth] = useState(monthKey(today))
  const [filter, setFilter] = useState<Filter>('all')
  const [txEditor, setTxEditor] = useState<Transaction | 'new' | null>(null)
  const [debtEditor, setDebtEditor] = useState<Debt | 'new' | null>(null)
  const [payDebt, setPayDebt] = useState<Debt | null>(null)
  const [pending, setPending] = useState<null | { kind: 'tx' | 'debt'; id: string }>(null)
  const totals = monthTotals(store.transactions, month)
  const series = monthSeries(month, store.transactions).map((row) => ({
    ...row,
    label: shortMonth(row.ym, store.settings.lang),
  }))
  const slices = expenseByCategory(store.transactions, month)
  const debt = debtSummary(store.debts)
  const rows = store.transactions
    .filter((tx) => tx.date.startsWith(month))
    .filter((tx) => (filter === 'all' ? true : tx.type === filter))
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
  const hasChart = series.some((row) => row.income > 0 || row.expense > 0)

  return (
    <div>
      <PageHeader
        title={store.t('money')}
        subtitle={store.t('moneyLead')}
        settingsLabel={store.t('settings')}
        action={
          <Button size="sm" onClick={() => setTxEditor('new')}>
            {store.t('add')}
          </Button>
        }
      />
      <DatePager
        label={formatMonth(month, store.settings.lang)}
        prevLabel={store.t('prev')}
        nextLabel={store.t('next')}
        onPrev={() => setMonth(shift(month, -1))}
        onNext={() => setMonth(shift(month, 1))}
      />

      <div className="mt-4 grid grid-cols-3 gap-2">
        <Stat label={store.t('income')} value={inr(totals.income)} tone="text-good" />
        <Stat label={store.t('expense')} value={inr(totals.expense)} tone="text-accent" />
        <Stat
          label={totals.savings >= 0 ? store.t('savings') : store.t('overspent')}
          value={inr(totals.savings)}
          tone={totals.savings >= 0 ? 'text-good' : 'text-bad'}
        />
      </div>

      <SectionLabel>{x('budgets')}</SectionLabel>
      <BudgetCard month={month} />

      <SectionLabel>{store.t('debt')}</SectionLabel>
      <Card className="mb-4">
        <p className="text-sm text-muted">{store.t('debtLead')}</p>
        {store.debts.length === 0 ? (
          <div className="mt-3">
            <Empty title={store.t('emptyDebt')} body={store.t('debtEmptyBody')} action={<Button onClick={() => setDebtEditor('new')}>{store.t('addDebt')}</Button>} />
          </div>
        ) : (
          <>
            <p className="mt-3 font-display text-3xl nums">{inr(debt.remaining)}</p>
            <p className="mt-1 text-sm text-muted">{store.tf('paidPct', { pct: debt.pct })} · {store.t('debtHint')}</p>
            <div className="mt-3">
              <Bar value={debt.pct} />
            </div>
            <div className="mt-4 flex flex-col gap-3">
              {store.debts.map((item) => {
                const left = Math.max(item.total - item.paid, 0)
                const pct = item.total > 0 ? Math.min(100, Math.round((Math.min(item.paid, item.total) / item.total) * 100)) : 0
                return (
                  <div key={item.id} className="rounded-xl border border-line p-3">
                    <button type="button" className="w-full text-left" onClick={() => setDebtEditor(item)}>
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm nums">{left === 0 ? store.t('cleared') : inr(left)}</p>
                      </div>
                      <p className="mt-1 text-xs text-muted">
                        {store.t('paid')} {inr(item.paid)} · {store.t('total')} {inr(item.total)}
                      </p>
                      <div className="mt-2">
                        <Bar value={pct} />
                      </div>
                    </button>
                    <DebtInsights debt={item} />
                    {left > 0 && (
                      <Button className="mt-3 w-full" variant="pop" size="sm" onClick={() => setPayDebt(item)}>
                        {store.t('logPayment')}
                      </Button>
                    )}
                  </div>
                )
              })}
            </div>
            <Button className="mt-3 w-full" variant="outline" onClick={() => setDebtEditor('new')}>
              {store.t('addDebt')}
            </Button>
          </>
        )}
      </Card>

      <SectionLabel>{store.t('sixMonths')}</SectionLabel>
      <Card className="mb-4">
        {hasChart ? (
          <MoneyBars data={series} dark={store.resolvedDark} income={store.t('income')} expense={store.t('expense')} />
        ) : (
          <p className="text-sm text-muted">{store.t('noChartMoney')}</p>
        )}
        <p className="mt-2 text-xs text-muted">{store.t('incomeVsExpense')}</p>
      </Card>

      <SectionLabel>{store.t('spendingBy')}</SectionLabel>
      <Card className="mb-4">
        {slices.length === 0 ? (
          <p className="text-sm text-muted">{store.t('noSpend')}</p>
        ) : (
          <>
            <SpendPie data={slices} />
            <ul className="mt-1 flex flex-col gap-2">
              {slices.map((slice) => (
                <li key={slice.name} className="flex items-center justify-between text-sm">
                  <span>{slice.name}</span>
                  <span className="nums">{inr(slice.value)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <div className="mb-3 flex items-center justify-between gap-2">
        <SectionLabel>{store.t('transactions')}</SectionLabel>
      </div>
      <Segmented
        label={store.t('transactions')}
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: store.t('all') },
          { value: 'income', label: store.t('income') },
          { value: 'expense', label: store.t('expense') },
        ]}
      />
      <div className="mt-3 flex flex-col gap-2">
        {rows.length === 0 && <Empty title={store.t('emptyTx')} body={store.t('txEmpty')} action={<Button onClick={() => setTxEditor('new')}>{store.t('addEntry')}</Button>} />}
        {rows.map((tx) => (
          <button key={tx.id} type="button" onClick={() => setTxEditor(tx)} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-card px-3 py-3 text-left">
            <div className="min-w-0">
              <p className="truncate font-medium">{tx.categoryName}</p>
              <p className="text-xs text-muted">
                {formatDay(tx.date, store.settings.lang)}
                {tx.note ? ` · ${tx.note}` : ''}
              </p>
            </div>
            <p className={tx.type === 'income' ? 'nums font-medium text-good' : 'nums font-medium'}>
              {tx.type === 'income' ? '+' : '−'}
              {inr(tx.amount)}
            </p>
          </button>
        ))}
      </div>

      <Sheet open={txEditor !== null} title={txEditor && txEditor !== 'new' ? store.t('editTx') : store.t('newTx')} onClose={() => setTxEditor(null)}>
        {txEditor && (
          <TxForm
            tx={txEditor === 'new' ? null : txEditor}
            onClose={() => setTxEditor(null)}
            onDelete={(id) => {
              setTxEditor(null)
              setPending({ kind: 'tx', id })
            }}
          />
        )}
      </Sheet>
      <Sheet open={debtEditor !== null} title={debtEditor && debtEditor !== 'new' ? store.t('editDebt') : store.t('newDebt')} onClose={() => setDebtEditor(null)}>
        {debtEditor && (
          <DebtForm
            debt={debtEditor === 'new' ? null : debtEditor}
            onClose={() => setDebtEditor(null)}
            onDelete={(id) => {
              setDebtEditor(null)
              setPending({ kind: 'debt', id })
            }}
          />
        )}
      </Sheet>
      <Sheet open={payDebt !== null} title={store.t('paymentTitle')} description={payDebt?.name} onClose={() => setPayDebt(null)}>
        {payDebt && <PayForm debt={payDebt} onClose={() => setPayDebt(null)} />}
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
          if (pending.kind === 'tx') void store.deleteTransaction(pending.id)
          else void store.deleteDebt(pending.id)
          setPending(null)
        }}
      />
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className={`mt-1 font-display text-lg leading-tight nums ${tone}`}>{value}</p>
    </div>
  )
}

function TxForm({ tx, onClose, onDelete }: { tx: Transaction | null; onClose: () => void; onDelete: (id: string) => void }) {
  const store = useStore()
  const [type, setType] = useState<TxType>(tx?.type ?? 'expense')
  const [amount, setAmount] = useState(tx ? String(tx.amount) : '')
  const [categoryId, setCategoryId] = useState(tx?.categoryId ?? '')
  const [custom, setCustom] = useState('')
  const [date, setDate] = useState(tx?.date ?? todayISO())
  const [note, setNote] = useState(tx?.note ?? '')
  const [error, setError] = useState('')
  const options = store.categories.filter((category) => category.kind === type)

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        const value = parsePositive(amount)
        if (value === null) {
          setError(store.t('needAmount'))
          return
        }
        void (async () => {
          let category = options.find((item) => item.id === categoryId) ?? options[0]
          if (custom.trim()) {
            const created = await store.addCategory(custom, type)
            if (created) category = created
          }
          if (!category) {
            setError(store.t('needCategory'))
            return
          }
          await store.saveTransaction(
            { type, amount: value, categoryId: category.id, categoryName: category.name, date, note },
            tx?.id,
          )
          onClose()
        })()
      }}
    >
      <Segmented
        label={store.t('amount')}
        value={type}
        onChange={(next) => {
          setType(next)
          setCategoryId('')
        }}
        options={[
          { value: 'expense', label: store.t('expense') },
          { value: 'income', label: store.t('income') },
        ]}
      />
      <TextField label={store.t('amount')} value={amount} onChange={setAmount} inputMode="decimal" placeholder={store.t('amountPh')} />
      {error && <FieldError>{error}</FieldError>}
      <SelectField label={store.t('category')} value={categoryId} onChange={setCategoryId}>
        <option value="">{store.t('category')}</option>
        {options.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </SelectField>
      <TextField label={store.t('orNewCategory')} value={custom} onChange={setCustom} placeholder={store.t('newCategory')} />
      <TextField label={store.t('date')} type="date" value={date} onChange={setDate} />
      <TextArea label={store.t('noteOptional')} value={note} onChange={setNote} />
      <Button type="submit" className="w-full">{store.t('save')}</Button>
      {tx && (
        <Button variant="danger" className="w-full" onClick={() => onDelete(tx.id)}>
          {store.t('deleteTx')}
        </Button>
      )}
    </form>
  )
}

function DebtForm({ debt, onClose, onDelete }: { debt: Debt | null; onClose: () => void; onDelete: (id: string) => void }) {
  const store = useStore()
  const [name, setName] = useState(debt?.name ?? '')
  const [total, setTotal] = useState(debt ? String(debt.total) : '')
  const [paid, setPaid] = useState(debt ? String(debt.paid) : '0')
  const [note, setNote] = useState(debt?.note ?? '')
  const [monthly, setMonthly] = useState(debt?.monthly ? String(debt.monthly) : '')
  const [rate, setRate] = useState(debt?.ratePct ? String(debt.ratePct) : '')
  const [dueDay, setDueDay] = useState(debt?.dueDay ? String(debt.dueDay) : '')
  const x = useX()
  const [error, setError] = useState('')
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        const totalN = parsePositive(total)
        const paidN = paid.trim() === '' || paid.trim() === '0' ? 0 : parsePositive(paid)
        if (!name.trim()) {
          setError(store.t('needName'))
          return
        }
        if (totalN === null || paidN === null) {
          setError(store.t('needAmount'))
          return
        }
        const monthlyN = parseOptionalNumber(monthly)
        const rateN = parseOptionalNumber(rate)
        const dayN = parseOptionalNumber(dueDay)
        void store.saveDebt(
          {
            name,
            total: totalN,
            paid: paidN,
            note,
            monthly: monthlyN && monthlyN > 0 ? monthlyN : undefined,
            ratePct: rateN && rateN > 0 ? rateN : undefined,
            dueDay: dayN && Number.isInteger(dayN) && dayN >= 1 && dayN <= 28 ? dayN : undefined,
          },
          debt?.id,
        )
        onClose()
      }}
    >
      <TextField label={store.t('debtName')} value={name} onChange={setName} placeholder={store.t('creditorPh')} />
      <TextField label={store.t('totalAmount')} value={total} onChange={setTotal} inputMode="decimal" />
      <TextField label={store.t('alreadyPaid')} value={paid} onChange={setPaid} inputMode="decimal" />
      <TextField label={x('monthlyPay')} value={monthly} onChange={setMonthly} inputMode="decimal" hint={x('monthlyPayHint')} />
      <TextField label={x('ratePct')} value={rate} onChange={setRate} inputMode="decimal" hint={x('ratePctHint')} />
      <TextField label={x('dueDay')} value={dueDay} onChange={setDueDay} inputMode="numeric" hint={x('dueDayHint')} />
      {error && <FieldError>{error}</FieldError>}
      <TextArea label={store.t('note')} value={note} onChange={setNote} />
      <Button type="submit" className="w-full">{store.t('save')}</Button>
      {debt && (
        <Button variant="danger" className="w-full" onClick={() => onDelete(debt.id)}>
          {store.t('deleteDebt')}
        </Button>
      )}
    </form>
  )
}

function PayForm({ debt, onClose }: { debt: Debt; onClose: () => void }) {
  const store = useStore()
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(todayISO())
  const [asExpense, setAsExpense] = useState(true)
  const [error, setError] = useState('')
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        const value = parsePositive(amount)
        if (value === null) {
          setError(store.t('needAmount'))
          return
        }
        void store.logDebtPayment(debt.id, value, date, asExpense)
        onClose()
      }}
    >
      <TextField label={store.t('paymentAmount')} value={amount} onChange={setAmount} inputMode="decimal" />
      {error && <FieldError>{error}</FieldError>}
      <TextField label={store.t('date')} type="date" value={date} onChange={setDate} />
      <SwitchField label={store.t('recordAsExpense')} hint={store.t('recordHint')} checked={asExpense} onCheckedChange={setAsExpense} />
      <Button type="submit" className="w-full">{store.t('save')}</Button>
    </form>
  )
}

function shift(ym: string, delta: number) {
  const [y, m] = ym.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1 + delta, 1))
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`
}
