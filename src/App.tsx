import { useEffect } from 'react'
import { Shell } from './components/Shell'
import { useRoute } from './lib/route'
import { useStore } from './lib/store'
import { Body } from './pages/Body'
import { FoodPage } from './pages/Food'
import { Home } from './pages/Home'
import { Money } from './pages/Money'
import { Settings } from './pages/Settings'
import { Tasks } from './pages/Tasks'

export default function App() {
  const { ready, t } = useStore()
  const route = useRoute()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route.tab, route.body, route.workout])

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

  return (
    <Shell>
      {route.tab === 'home' && <Home />}
      {route.tab === 'tasks' && <Tasks />}
      {route.tab === 'money' && <Money />}
      {route.tab === 'body' && <Body view={route.body} workout={route.workout} />}
      {route.tab === 'food' && <FoodPage />}
      {route.tab === 'settings' && <Settings />}
    </Shell>
  )
}
