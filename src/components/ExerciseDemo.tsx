import { Pause, Play, PlayCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { DRAWN, stepsFor } from '../lib/demoSteps'
import { useStore } from '../lib/store'
import type { Exercise } from '../types'
import { Sheet } from './Sheet'
import { StickDemo } from './StickDemo'
import { Button } from './ui'

type Frames = [string, string]

const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** "Watch demo" button: opens an in-app animated demo that works offline. */
export function ExerciseDemoButton({ exercise, size = 'sm' }: { exercise: Exercise; size?: 'sm' | 'md' }) {
  const store = useStore()
  const [open, setOpen] = useState(false)
  const name = store.settings.lang === 'ta' ? exercise.nameTa : exercise.name
  return (
    <>
      <Button variant="secondary" size={size} onClick={() => setOpen(true)}>
        <PlayCircle className="h-4 w-4" aria-hidden />
        {store.t('watchVideo')}
      </Button>
      {open && <DemoSheet exercise={exercise} title={name} onClose={() => setOpen(false)} />}
    </>
  )
}

function DemoSheet({ exercise, title, onClose }: { exercise: Exercise; title: string; onClose: () => void }) {
  const store = useStore()
  const lang = store.settings.lang
  const [playing, setPlaying] = useState(() => !reduceMotion())
  const drawn = exercise.custom ? undefined : DRAWN[exercise.id]
  const steps = exercise.custom ? null : stepsFor(exercise.id, lang)
  const [frames, setFrames] = useState<Frames | null>(null)
  const [broken, setBroken] = useState(false)

  useEffect(() => {
    if (exercise.custom || drawn) return
    let cancel = false
    void import('../lib/demoImages').then((mod) => {
      if (!cancel) setFrames(mod.default[exercise.id] ?? null)
    })
    return () => {
      cancel = true
    }
  }, [exercise.custom, exercise.id, drawn])

  const photo = !exercise.custom && !drawn
  return (
    <Sheet open title={title} description={store.t('howToVideo')} onClose={onClose}>
      <div className="flex flex-col gap-3">
        <div className="relative aspect-[3/2] w-full overflow-hidden rounded-2xl bg-accent-soft">
          {drawn && <StickDemo poses={drawn.poses} scene={drawn.scene} ms={drawn.ms} playing={playing} label={title} />}
          {photo && frames && <Crossfade frames={frames} playing={playing} alt={title} />}
          {photo && !frames && <div className="absolute inset-0 grid place-items-center text-sm text-muted">…</div>}
          {exercise.custom && exercise.demoImage && !broken && (
            <img src={exercise.demoImage} alt={title} className="h-full w-full object-contain" onError={() => setBroken(true)} />
          )}
          {exercise.custom && (!exercise.demoImage || broken) && (
            <div className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-muted">
              {broken ? store.t('demoBroken') : store.t('noDemoYet')}
            </div>
          )}
        </div>
        {(drawn || photo) && (
          <Button variant="outline" size="sm" className="self-start" onClick={() => setPlaying((value) => !value)}>
            {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
            {playing ? store.t('pause') : store.t('play')}
          </Button>
        )}
        {steps ? (
          <ol className="flex list-none flex-col gap-2 p-0">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm leading-relaxed">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-fg">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        ) : (
          exercise.tip && <p className="text-sm leading-relaxed text-muted">{exercise.tip}</p>
        )}
        <p className="text-xs text-muted">{photo ? store.t('demoCreditPhoto') : drawn ? store.t('demoCreditDrawn') : store.t('worksOffline')}</p>
      </div>
    </Sheet>
  )
}

function Crossfade({ frames, playing, alt }: { frames: Frames; playing: boolean; alt: string }) {
  const [frame, setFrame] = useState(0)
  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setFrame((value) => 1 - value), 900)
    return () => window.clearInterval(id)
  }, [playing])
  return (
    <>
      <img src={frames[0]} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
      <img
        src={frames[1]}
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out"
        style={{ opacity: frame }}
      />
    </>
  )
}
