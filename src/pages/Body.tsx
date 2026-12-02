import { Activity } from './body/Activity'
import { Measure } from './body/Measure'
import { Workout } from './body/Workout'
import { PageHeader, Segmented } from '../components/ui'
import { go, pathFor, type BodyView } from '../lib/route'
import { useStore } from '../lib/store'

export function Body({ view, workout }: { view: BodyView; workout: 'today' | 'library' | 'plans' }) {
  const store = useStore()
  return (
    <div>
      <PageHeader title={store.t('body')} subtitle={store.t('bodyTabLead')} settingsLabel={store.t('settings')} />
      <Segmented
        label={store.t('body')}
        value={view}
        onChange={(next) => go(pathFor('body', next, workout))}
        options={[
          { value: 'workout', label: store.t('workout') },
          { value: 'measure', label: store.t('measure') },
          { value: 'activity', label: store.t('activity') },
        ]}
      />
      {view === 'workout' && <Workout view={workout} />}
      {view === 'measure' && <Measure />}
      {view === 'activity' && <Activity />}
    </div>
  )
}
