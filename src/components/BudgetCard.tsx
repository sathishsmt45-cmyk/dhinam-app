import { useState } from 'react'
import { budgetState, spentByCategory } from '../lib/extra'
import { inr } from '../lib/format'
import { useX } from '../lib/i18nExtra'
import { parsePositive } from '../lib/numbers'
import { useStore } from '../lib/store'
import { cn } from '../lib/cn'
import { Sheet } from './Sheet'
import { Bar, Button, Card, TextField } from './ui'

/** Monthly budget limits per expense category, with near/over warnings. */
export function BudgetCard({ month }: { month: string }) {
  const store = useStore()
  const x = useX()
  const [open, setOpen] = useState(false)
  const spent = spentByCategory(store.transactions, month)
  const expenseCats = store.categories.filter((c) => c.kind === 'expense')
  const rows = expenseCats
    .filter((c) => (store.extra.budgets[c.id] ?? 0) > 0)
    .map((c) => {
      const limit = store.extra.budgets[c.id]!
      const used = spent[c.id] ?? 0
      return { c, limit, used, state: budgetState(used, limit) }
    })
  const over = rows.filter((r) => r.state === 'over')
  const near = rows.filter((r) => r.state === 'near')

  return (
    <Card className="mb-4">
      <p className="text-sm text-muted">{x('budgetLead')}</p>
      {over.length > 0 && <p className="mt-2 rounded-xl bg-bad/10 px-3 py-2 text-sm font-medium text-bad">{x('budgetOver', { names: over.map((r) => r.c.name).join(', ') })}</p>}
      {near.length > 0 && <p className="mt-2 rounded-xl bg-warn/10 px-3 py-2 text-sm font-medium text-warn">{x('budgetNear', { names: near.map((r) => r.c.name).join(', ') })}</p>}
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted">{x('noBudgets')}</p>
      ) : (
        <div className="mt-3 flex flex-col gap-3">
          {rows.map(({ c, limit, used, state }) => (
            <div key={c.id}>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium">{c.name}</span>
                <span className={cn('nums', state === 'over' ? 'text-bad' : state === 'near' ? 'text-warn' : 'text-muted')}>
                  {inr(used)} / {inr(limit)}
                </span>
              </div>
              <div className="mt-1">
                <Bar value={used} max={limit} tone={state === 'over' ? 'bad' : state === 'near' ? 'pop' : 'accent'} />
              </div>
            </div>
          ))}
        </div>
      )}
      <Button className="mt-3 w-full" variant="outline" onClick={() => setOpen(true)}>
        {x('setBudgets')}
      </Button>
      <Sheet open={open} title={x('setBudgets')} description={x('budgetSheetHint')} onClose={() => setOpen(false)}>
        {open && <BudgetForm onClose={() => setOpen(false)} />}
      </Sheet>
    </Card>
  )
}

function BudgetForm({ onClose }: { onClose: () => void }) {
  const store = useStore()
  const x = useX()
  const cats = store.categories.filter((c) => c.kind === 'expense')
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(cats.map((c) => [c.id, store.extra.budgets[c.id] ? String(store.extra.budgets[c.id]) : ''])),
  )
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        const budgets: Record<string, number> = {}
        for (const c of cats) {
          const n = parsePositive(values[c.id] ?? '')
          if (n !== null) budgets[c.id] = n
        }
        void store.saveExtra({ budgets }, store.t('saved'))
        onClose()
      }}
    >
      {cats.map((c) => (
        <TextField key={c.id} label={c.name} value={values[c.id] ?? ''} onChange={(v) => setValues((prev) => ({ ...prev, [c.id]: v }))} inputMode="decimal" placeholder={x('noLimit')} />
      ))}
      <Button type="submit" className="w-full">{store.t('save')}</Button>
    </form>
  )
}
