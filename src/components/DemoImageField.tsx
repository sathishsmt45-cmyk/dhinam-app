import { ImagePlus, Trash2 } from 'lucide-react'
import { useId, useState } from 'react'
import { useStore } from '../lib/store'
import { Button, FieldError, TextField } from './ui'

const MAX_GIF_BYTES = 1_500_000

/** Shrink a picked picture to about 480px wide so it stays light in storage. GIFs keep their animation. */
function readPicture(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('read'))
    reader.onload = () => {
      const url = String(reader.result)
      if (file.type === 'image/gif') {
        if (file.size > MAX_GIF_BYTES) reject(new Error('big'))
        else resolve(url)
        return
      }
      const img = new Image()
      img.onerror = () => reject(new Error('read'))
      img.onload = () => {
        const scale = Math.min(1, 480 / img.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(img.width * scale))
        canvas.height = Math.max(1, Math.round(img.height * scale))
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('read'))
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        const webp = canvas.toDataURL('image/webp', 0.75)
        resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.75))
      }
      img.src = url
    }
    reader.readAsDataURL(file)
  })
}

export function DemoImageField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const store = useStore()
  const inputId = useId()
  const [error, setError] = useState('')
  const uploaded = value.startsWith('data:')
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">{store.t('demoImageLabel')}</p>
      {value && (
        <img
          src={value}
          alt=""
          className="max-h-40 w-full rounded-xl border border-line bg-paper object-contain"
          onError={() => setError(store.t('demoBroken'))}
        />
      )}
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm">
          <label htmlFor={inputId} className="cursor-pointer">
            <ImagePlus className="h-4 w-4" aria-hidden />
            {store.t('demoUpload')}
          </label>
        </Button>
        {value && (
          <Button variant="ghost" size="sm" onClick={() => { onChange(''); setError('') }}>
            <Trash2 className="h-4 w-4" aria-hidden />
            {store.t('demoRemove')}
          </Button>
        )}
      </div>
      <input
        id={inputId}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (!file) return
          setError('')
          readPicture(file).then(onChange, () => setError(store.t('demoBroken')))
        }}
      />
      {!uploaded && <TextField label={store.t('demoUrlLabel')} value={value} onChange={(next) => { onChange(next); setError('') }} placeholder={store.t('demoUrlPh')} hint={store.t('demoImageHint')} />}
      {uploaded && <p className="text-xs text-muted">{store.t('demoImageHint')}</p>}
      {error && <FieldError>{error}</FieldError>}
    </div>
  )
}
