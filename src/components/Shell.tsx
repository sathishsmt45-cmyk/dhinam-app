import { Dumbbell, House, IndianRupee, LayoutGrid, ListChecks, UtensilsCrossed } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { pathFor, useRoute, type Tab } from '../lib/route'
import { useStore } from '../lib/store'

const TABS: { id: Tab; icon: typeof House }[] = [
  { id: 'home', icon: House },
  { id: 'tasks', icon: ListChecks },
  { id: 'money', icon: IndianRupee },
  { id: 'body', icon: Dumbbell },
  { id: 'food', icon: UtensilsCrossed },
  { id: 'more', icon: LayoutGrid },
]

export function Shell({ children }: { children: ReactNode }) {
  const route = useRoute()
  const { flash, dismissFlash } = useStore()
  return (
    <div className="min-h-dvh bg-shell text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col overflow-x-hidden bg-paper md:shadow-[0_0_0_1px_var(--line)]">
        {flash && (
          <button
            type="button"
            onClick={dismissFlash}
            className="fixed inset-x-0 bottom-24 z-[70] mx-auto w-[min(520px,calc(100%-1.5rem))] rounded-2xl bg-ink px-4 py-3 text-left text-sm text-paper shadow-lg"
          >
            {flash}
          </button>
        )}
        <main className="flex-1 px-4 pb-28 pt-[max(0.85rem,env(safe-area-inset-top))]">{children}</main>
        {route.tab !== 'settings' && <TabBar />}
      </div>
    </div>
  )
}

function TabBar() {
  const route = useRoute()
  const { t } = useStore()
  const labels: Record<Tab, string> = {
    home: t('home'),
    tasks: t('tasks'),
    money: t('money'),
    body: t('body'),
    food: t('food'),
    more: t('more'),
    settings: t('settings'),
  }
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40" aria-label={t('home')}>
      <div className="mx-auto flex max-w-[520px] border-t border-line bg-card/95 px-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1 backdrop-blur">
        {TABS.map((tab) => {
          const active = route.tab === tab.id
          const Icon = tab.icon
          const href = pathFor(tab.id, route.body, route.workout)
          return (
            <a
              key={tab.id}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium',
                active ? 'bg-accent-soft text-accent' : 'text-muted',
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} />
              {labels[tab.id]}
            </a>
          )
        })}
      </div>
    </nav>
  )
}
