import { ExternalLink, PlayCircle, Search, WifiOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import { videoInfo } from '../lib/exercises'
import { useStore } from '../lib/store'
import type { Exercise } from '../types'
import { Sheet } from './Sheet'
import { Button } from './ui'

function useOnline() {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}

/** "Watch video" button. Opens an in-app player (youtube-nocookie) with an Open on YouTube fallback. */
export function ExerciseVideoButton({ exercise, size = 'sm' }: { exercise: Exercise; size?: 'sm' | 'md' }) {
  const store = useStore()
  const info = videoInfo(exercise)
  const [open, setOpen] = useState(false)
  const name = store.settings.lang === 'ta' ? exercise.nameTa : exercise.name

  if (!info.embedId) {
    return (
      <Button asChild variant="secondary" size={size}>
        <a href={info.openUrl} target="_blank" rel="noopener noreferrer">
          {info.isSearch ? <Search className="h-4 w-4" aria-hidden /> : <ExternalLink className="h-4 w-4" aria-hidden />}
          {info.isSearch ? store.t('searchVideo') : store.t('watchVideo')}
        </a>
      </Button>
    )
  }

  return (
    <>
      <Button variant="secondary" size={size} onClick={() => setOpen(true)}>
        <PlayCircle className="h-4 w-4" aria-hidden />
        {store.t('watchVideo')}
      </Button>
      <VideoSheet open={open} onClose={() => setOpen(false)} title={name} embedId={info.embedId} openUrl={info.openUrl} />
    </>
  )
}

function VideoSheet({
  open,
  onClose,
  title,
  embedId,
  openUrl,
}: {
  open: boolean
  onClose: () => void
  title: string
  embedId: string
  openUrl: string
}) {
  const store = useStore()
  const online = useOnline()
  return (
    <Sheet open={open} title={title} description={store.t('howToVideo')} onClose={onClose}>
      <div className="flex flex-col gap-3">
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-ink">
          {online ? (
            <iframe
              className="absolute inset-0 h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${embedId}?rel=0&modestbranding=1&playsinline=1`}
              title={title}
              loading="lazy"
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-paper">
              <WifiOff className="h-8 w-8" aria-hidden />
              <p className="text-sm font-medium">{store.t('needInternet')}</p>
            </div>
          )}
        </div>
        <Button asChild variant="outline" className="w-full">
          <a href={openUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-4 w-4" aria-hidden />
            {store.t('openOnYoutube')}
          </a>
        </Button>
      </div>
    </Sheet>
  )
}
