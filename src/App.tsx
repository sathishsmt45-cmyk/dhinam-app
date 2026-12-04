import { useEffect, useState } from 'react'
import { LockScreen } from './components/LockScreen'
import { useReminderEngine } from './lib/reminders'
import { Shell } from './components/Shell'
import { useRoute } from './lib/route'
import { useStore } from './lib/store'
import { Body } from './pages/Body'
import { FoodPage } from './pages/Food'
import { Home } from './pages/Home'
import { Money } from './pages/Money'
import { More } from './pages/More'
import { Settings } from './pages/Settings'
import { Tasks } from './pages/Tasks'

export default function App() {
  const { ready, t, extra, settings } = useStore()
  const route = useRoute()
  const [unlocked, setUnlocked] = useState(false)
  useReminderEngine()

  useEffect(() => {
    if (ready && !extra.lock) setUnlocked(true)
  }, [ready, extra.lock])

  useEffect(() => {
    let hiddenAt = 0
    const onChange = () => {
      if (document.visibilityState === 'hidden') hiddenAt = Date.now()
      else if (hiddenAt && Date.now() - hiddenAt > 60_000) setUnlocked(false)
    }
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route.tab, route.body, route.workout, route.more])

  if (!ready) {
    return (
      <div className="grid min-h-dvh place-items-center bg-paper px-6 text-center text-ink">
        <div>
          <p className="font-display text-4xl">{t('appName')}</p>
          <p className="mt-2 text-sm text-muted">{t('opening')}</p>
        </div>
      </div>
    )
  }

  if (extra.lock && !unlocked) return <LockScreen lock={extra.lock} lang={settings.lang} onUnlock={() => setUnlocked(true)} />

  return (
    <Shell>
      {route.tab === 'home' && <Home />}
      {route.tab === 'tasks' && <Tasks />}
      {route.tab === 'money' && <Money />}
      {route.tab === 'body' && <Body view={route.body} workout={route.workout} />}
      {route.tab === 'food' && <FoodPage />}
      {route.tab === 'more' && <More view={route.more} />}
      {route.tab === 'settings' && <Settings />}
    </Shell>
  )
}
