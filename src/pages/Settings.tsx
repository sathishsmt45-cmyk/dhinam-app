import { useState } from 'react'
import { useInstallPrompt } from '../components/install'
import { PinSettings } from '../components/PinSettings'
import { ConfirmDialog } from '../components/Sheet'
import { Button, Card, PageHeader, SectionLabel, Segmented, TextField } from '../components/ui'
import { buildBackup } from '../lib/backup'
import { todayISO } from '../lib/dates'
import { downloadJson, readJsonFile } from '../lib/download'
import { go } from '../lib/route'
import { useStore } from '../lib/store'
import type { Lang, ThemeMode } from '../types'

export function Settings() {
  const store = useStore()
  const install = useInstallPrompt()
  const [confirm, setConfirm] = useState<null | 'clear' | 'import'>(null)
  const [incoming, setIncoming] = useState<unknown>(null)
  const [fileError, setFileError] = useState('')

  return (
    <div>
      <PageHeader
        title={store.t('settings')}
        subtitle={store.t('settingsLead')}
        action={
          <Button size="sm" variant="outline" onClick={() => go('#/')}>
            {store.t('back')}
          </Button>
        }
      />

      <SectionLabel>{store.t('appearance')}</SectionLabel>
      <Card className="mb-4 flex flex-col gap-3">
        <TextField
          label={store.t('name')}
          value={store.settings.name}
          hint={store.t('nameHint')}
          onChange={(name) => void store.setSettings({ name: name || 'Sathish' })}
        />
        <div>
          <p className="mb-1.5 text-sm font-medium">{store.t('language')}</p>
          <Segmented
            label={store.t('language')}
            value={store.settings.lang}
            onChange={(lang: Lang) => void store.setSettings({ lang })}
            options={[
              { value: 'en', label: store.t('english') },
              { value: 'ta', label: store.t('tamil') },
            ]}
          />
          <p className="mt-1 text-xs text-muted">{store.t('langHint')}</p>
        </div>
        <div>
          <p className="mb-1.5 text-sm font-medium">{store.t('theme')}</p>
          <Segmented
            label={store.t('theme')}
            value={store.settings.theme}
            onChange={(theme: ThemeMode) => void store.setSettings({ theme })}
            options={[
              { value: 'light', label: store.t('light') },
              { value: 'dark', label: store.t('dark') },
              { value: 'system', label: store.t('system') },
            ]}
          />
          <p className="mt-1 text-xs text-muted">{store.t('themeHint')}</p>
        </div>
      </Card>

      <SectionLabel>{store.t('goals')}</SectionLabel>
      <Card className="mb-4 flex flex-col gap-3">
        <p className="text-sm text-muted">{store.t('goalsHint')}</p>
        <Goal label={store.t('calorieGoal')} value={store.settings.calorieGoal} onSave={(calorieGoal) => void store.setSettings({ calorieGoal })} />
        <Goal label={store.t('waterGoal')} value={store.settings.waterGoalMl} onSave={(waterGoalMl) => void store.setSettings({ waterGoalMl })} />
        <Goal label={store.t('stepGoal')} value={store.settings.stepGoal} onSave={(stepGoal) => void store.setSettings({ stepGoal })} />
        <Goal label={store.t('goalWeight')} value={store.settings.goalWeightKg} onSave={(goalWeightKg) => void store.setSettings({ goalWeightKg })} />
        <Goal label={store.t('bodyWeight')} value={store.settings.bodyWeightKg} onSave={(bodyWeightKg) => void store.setSettings({ bodyWeightKg })} />
        <p className="text-xs leading-relaxed text-muted">{store.t('bodyWeightHint')}</p>
      </Card>

      <SectionLabel>{store.t('data')}</SectionLabel>
      <Card className="mb-4 flex flex-col gap-3">
        <p className="text-sm leading-relaxed text-muted">{store.t('dataLead')}</p>
        <p className="text-sm leading-relaxed">{store.t('onDevice')}</p>
        <Button variant="outline" onClick={() => store.exportBackup()}>{store.t('exportJson')}</Button>
        <p className="text-xs text-muted">{store.t('exportHelp')}</p>
        <label className="flex h-11 cursor-pointer items-center justify-center rounded-xl border border-line bg-card text-[15px] font-medium">
          {store.t('importJson')}
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (!file) return
              void readJsonFile(file)
                .then((raw) => {
                  setIncoming(raw)
                  setFileError('')
                  setConfirm('import')
                })
                .catch(() => setFileError(store.t('importBad')))
            }}
          />
        </label>
        {fileError && <p className="text-sm text-bad">{fileError}</p>}
        <p className="text-xs text-muted">{store.t('importHelp')}</p>
        <Button variant="secondary" onClick={() => void store.loadSample()}>{store.t('loadSample')}</Button>
        <Button variant="outline" onClick={() => void store.removeSample()} disabled={!store.hasSample}>
          {store.t('removeSample')}
        </Button>
        <p className="text-xs text-muted">{store.t('sampleHelp')}</p>
      </Card>

      <PinSettings />

      <SectionLabel>{store.t('installTitle')}</SectionLabel>
      <Card className="mb-4">
        <p className="text-sm leading-relaxed text-muted">{store.t('pwaReady')} {store.t('noAccount')}</p>
        {install.installed ? (
          <p className="mt-2 text-sm">{store.t('installedHint')}</p>
        ) : install.canInstall ? (
          <Button className="mt-3" onClick={() => void install.install()}>{store.t('installNow')}</Button>
        ) : (
          <p className="mt-2 text-sm leading-relaxed">{store.t('installHelp')}</p>
        )}
      </Card>

      <SectionLabel>{store.t('dangerZone')}</SectionLabel>
      <Card>
        <p className="text-sm text-muted">{store.t('wipeHelp')}</p>
        <Button className="mt-3" variant="danger" onClick={() => setConfirm('clear')}>
          {store.t('clearAll')}
        </Button>
      </Card>

      <ConfirmDialog
        open={confirm === 'clear'}
        title={store.t('clearTitle')}
        body={store.t('clearBody')}
        confirmLabel={store.t('yesClear')}
        cancelLabel={store.t('keep')}
        danger
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          void store.clearAll()
          setConfirm(null)
        }}
      />
      <ConfirmDialog
        open={confirm === 'import'}
        title={store.t('importConfirmTitle')}
        body={store.t('importConfirmBody')}
        confirmLabel={store.t('yesImport')}
        cancelLabel={store.t('keep')}
        danger
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          downloadJson(`dhinam-backup-before-import-${todayISO()}.json`, buildBackup({
            tasks: store.tasks,
            habitLogs: store.habitLogs,
            transactions: store.transactions,
            categories: store.categories,
            debts: store.debts,
            weights: store.weights,
            measurements: store.measurements,
            workouts: store.workouts,
            customExercises: store.customExercises,
            steps: store.steps,
            water: store.water,
            meals: store.meals,
            customFoods: store.customFoods,
            settings: store.settings,
            extra: store.extra,
          }))
          void store.importBackup(incoming)
          setConfirm(null)
        }}
      />
    </div>
  )
}

function Goal({ label, value, onSave }: { label: string; value: number; onSave: (value: number) => void }) {
  const [text, setText] = useState(String(value))
  return (
    <TextField
      label={label}
      value={text}
      inputMode="decimal"
      onChange={(next) => {
        setText(next)
        const n = Number(next)
        if (Number.isFinite(n) && n > 0) onSave(n)
      }}
    />
  )
}
