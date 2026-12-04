import { Bell, ChartCandlestick, ChevronRight, ClipboardList, Languages, MoonStar, Settings as SettingsIcon, type LucideIcon } from 'lucide-react'
import { Card, PageHeader } from '../components/ui'
import { useX } from '../lib/i18nExtra'
import { type MoreView } from '../lib/route'
import { useStore } from '../lib/store'
import { English } from './more/English'
import { Reminders } from './more/Reminders'
import { Report } from './more/Report'
import { Sleep } from './more/Sleep'
import { Trading } from './more/Trading'

export function More({ view }: { view: MoreView }) {
  if (view === 'trading') return <Trading />
  if (view === 'english') return <English />
  if (view === 'sleep') return <Sleep />
  if (view === 'report') return <Report />
  if (view === 'reminders') return <Reminders />
  return <Hub />
}

function Hub() {
  const store = useStore()
  const x = useX()
  const items: { href: string; icon: LucideIcon; title: string; body: string }[] = [
    { href: '#/more/report', icon: ClipboardList, title: x('report'), body: x('reportLead') },
    { href: '#/more/trading', icon: ChartCandlestick, title: x('trading'), body: x('tradingLead') },
    { href: '#/more/english', icon: Languages, title: x('english'), body: x('englishLead') },
    { href: '#/more/sleep', icon: MoonStar, title: x('sleep'), body: x('sleepLead') },
    { href: '#/more/reminders', icon: Bell, title: x('reminders'), body: x('remindersLead') },
    { href: '#/settings', icon: SettingsIcon, title: store.t('settings'), body: x('settingsLeadMore') },
  ]
  return (
    <div>
      <PageHeader title={store.t('more')} subtitle={x('moreLead')} />
      <div className="flex flex-col gap-2">
        {items.map((item) => (
          <a key={item.href} href={item.href} className="block">
            <Card className="flex items-center gap-3 p-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                <item.icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{item.title}</span>
                <span className="block text-sm text-muted">{item.body}</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden />
            </Card>
          </a>
        ))}
      </div>
    </div>
  )
}
