import { Lock as LockIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { checkPin, type Lock } from '../lib/extra'
import { xt } from '../lib/i18nExtra'
import type { Lang } from '../types'
import { Button } from './ui'

export function LockScreen({ lock, lang, onUnlock }: { lock: Lock; lang: Lang; onUnlock: () => void }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const [fails, setFails] = useState(0)
  const [waitUntil, setWaitUntil] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [busy, setBusy] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const wait = Math.max(0, Math.ceil((waitUntil - now) / 1000))

  useEffect(() => {
    if (waitUntil <= Date.now()) return
    const id = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(id)
  }, [waitUntil])

  const tryUnlock = async (value: string) => {
    if (busy || wait > 0 || value.length < 4) return
    setBusy(true)
    const ok = await checkPin(lock, value)
    setBusy(false)
    if (ok) {
      onUnlock()
      return
    }
    setError(true)
    setPin('')
    const next = fails + 1
    setFails(next)
    if (next % 5 === 0) {
      setWaitUntil(Date.now() + 30_000)
      setNow(Date.now())
    }
  }

  const press = (digit: string) => {
    setError(false)
    const next = (pin + digit).slice(0, 6)
    setPin(next)
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-paper px-6 text-ink">
      <div className="w-full max-w-[320px] text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand text-accent-fg">
          <LockIcon className="h-6 w-6" aria-hidden />
        </span>
        <h1 className="mt-4 font-display text-3xl">Dhinam</h1>
        <p className="mt-1 text-sm text-muted">{xt(lang, 'enterPin')}</p>
        <div className="my-5 flex justify-center gap-3" aria-live="polite" aria-label={`${pin.length}`}>
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className={`h-3.5 w-3.5 rounded-full border border-accent ${i < pin.length ? 'bg-accent' : ''}`} />
          ))}
        </div>
        {error && <p className="mb-3 text-sm font-medium text-bad">{xt(lang, 'wrongPin')}</p>}
        {wait > 0 && <p className="mb-3 text-sm text-warn">{xt(lang, 'tryAgainIn', { n: wait })}</p>}
        <div className="grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <Button key={d} variant="outline" className="h-14 text-xl" onClick={() => press(d)}>{d}</Button>
          ))}
          <Button variant="ghost" className="h-14" onClick={() => { setPin(pin.slice(0, -1)); setError(false) }}>⌫</Button>
          <Button variant="outline" className="h-14 text-xl" onClick={() => press('0')}>0</Button>
          <Button className="h-14" disabled={pin.length < 4 || busy || wait > 0} onClick={() => void tryUnlock(pin)}>{xt(lang, 'unlock')}</Button>
        </div>
        <button type="button" className="mt-5 text-sm text-muted underline" onClick={() => setShowHelp((v) => !v)}>{xt(lang, 'forgotPin')}</button>
        {showHelp && <p className="mt-2 text-xs leading-relaxed text-muted">{xt(lang, 'forgotPinBody')}</p>}
      </div>
    </div>
  )
}
