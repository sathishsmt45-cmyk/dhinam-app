import { useState } from 'react'
import { checkPin, makeLock } from '../lib/extra'
import { useX } from '../lib/i18nExtra'
import { useStore } from '../lib/store'
import { Button, Card, FieldError, SectionLabel, TextField } from './ui'

type Mode = null | 'set' | 'change' | 'off'

export function PinSettings() {
  const store = useStore()
  const x = useX()
  const lock = store.extra.lock
  const [mode, setMode] = useState<Mode>(null)
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const reset = () => {
    setMode(null)
    setCurrent('')
    setNext('')
    setAgain('')
    setError('')
  }
  const valid = (v: string) => /^\d{4,6}$/.test(v)

  const submit = async () => {
    setError('')
    setBusy(true)
    try {
      if ((mode === 'change' || mode === 'off') && lock && !(await checkPin(lock, current))) {
        setError(x('wrongPin'))
        return
      }
      if (mode === 'off') {
        await store.saveExtra({ lock: null }, x('pinOff'))
        reset()
        return
      }
      if (!valid(next)) {
        setError(x('pinRule'))
        return
      }
      if (next !== again) {
        setError(x('pinMismatch'))
        return
      }
      await store.saveExtra({ lock: await makeLock(next) }, x('pinOn'))
      reset()
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <SectionLabel>{x('appLock')}</SectionLabel>
      <Card className="mb-4 flex flex-col gap-3">
        <p className="text-sm leading-relaxed text-muted">{x('appLockBody')}</p>
        <p className="text-sm font-medium">{lock ? x('lockIsOn') : x('lockIsOff')}</p>
        {mode === null ? (
          <div className="flex flex-wrap gap-2">
            {!lock && <Button size="sm" onClick={() => setMode('set')}>{x('setPin')}</Button>}
            {lock && <Button size="sm" variant="outline" onClick={() => setMode('change')}>{x('changePin')}</Button>}
            {lock && <Button size="sm" variant="outline" onClick={() => setMode('off')}>{x('turnOffPin')}</Button>}
          </div>
        ) : (
          <form
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault()
              void submit()
            }}
          >
            {(mode === 'change' || mode === 'off') && <TextField label={x('currentPin')} type="password" inputMode="numeric" value={current} onChange={setCurrent} />}
            {mode !== 'off' && (
              <>
                <TextField label={x('newPin')} type="password" inputMode="numeric" value={next} onChange={setNext} hint={x('pinRule')} />
                <TextField label={x('repeatPin')} type="password" inputMode="numeric" value={again} onChange={setAgain} />
              </>
            )}
            {error && <FieldError>{error}</FieldError>}
            <div className="flex gap-2">
              <Button type="submit" disabled={busy}>{store.t('save')}</Button>
              <Button variant="outline" onClick={reset}>{store.t('cancel')}</Button>
            </div>
          </form>
        )}
      </Card>
    </>
  )
}
