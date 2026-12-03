import { addMonthsISO, monthsToPayoff, nextDue, paymentForMonths, totalInterest } from '../lib/extra'
import { todayISO } from '../lib/dates'
import { formatMonth, inr } from '../lib/format'
import { useX } from '../lib/i18nExtra'
import { useStore } from '../lib/store'
import type { Debt } from '../types'
import { cn } from '../lib/cn'

/** Payoff estimate, monthly plan and due-date line for one debt. */
export function DebtInsights({ debt }: { debt: Debt }) {
  const store = useStore()
  const x = useX()
  const today = todayISO()
  const left = Math.max(debt.total - debt.paid, 0)
  if (left <= 0) return null
  const rate = debt.ratePct ?? 0
  const months = debt.monthly ? monthsToPayoff(left, debt.monthly, rate) : undefined
  const due = debt.dueDay ? nextDue(debt.dueDay, today) : null
  const payoffYm = months ? addMonthsISO(today, months).slice(0, 7) : null
  const urgent = due !== null && due.days <= 3

  return (
    <div className="mt-3 flex flex-col gap-2 rounded-xl bg-accent-soft/60 p-3 text-sm">
      {due && (
        <p className={cn('font-medium', urgent ? 'text-bad' : 'text-ink')}>
          {due.days === 0 ? x('dueToday') : x('dueIn', { n: due.days })} · {x('dueDayOf', { day: debt.dueDay ?? 0 })}
        </p>
      )}
      {debt.monthly ? (
        months === null ? (
          <p className="text-bad">{x('payTooLow')}</p>
        ) : (
          <p>
            {x('payoffBy', { month: formatMonth(payoffYm ?? today.slice(0, 7), store.settings.lang), n: months ?? 0 })}
            {rate > 0 && months ? ` · ${x('interestAbout', { amount: inr(totalInterest(left, debt.monthly, months)) })}` : ''}
          </p>
        )
      ) : (
        <p className="text-muted">{x('setMonthlyHint')}</p>
      )}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{x('planTitle')}</p>
        <ul className="mt-1 flex flex-col gap-0.5">
          {[6, 12, 24].map((m) => (
            <li key={m} className="flex justify-between gap-2 nums">
              <span className="text-muted">{x('clearIn', { n: m })}</span>
              <span className="font-medium">{inr(paymentForMonths(left, m, rate))} {x('perMonth')}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
