import { Mic, MicOff, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { SubHeader } from '../../components/SubHeader'
import { Button, Card, SectionLabel, TextArea } from '../../components/ui'
import { cn } from '../../lib/cn'
import { addDays, todayISO } from '../../lib/dates'
import { englishStreak, type EnglishDay } from '../../lib/extra'
import { promptOfDay, wordOfDay } from '../../lib/english'
import { useX } from '../../lib/i18nExtra'
import { shortWeekday } from '../../lib/format'
import { useStore } from '../../lib/store'

interface Recognition {
  lang: string
  interimResults: boolean
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
  start: () => void
  stop: () => void
}

function recognitionCtor(): (new () => Recognition) | null {
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

function speak(text: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'en-IN'
  u.rate = 0.85
  window.speechSynthesis.speak(u)
}

export function English() {
  const store = useStore()
  const x = useX()
  const today = todayISO()
  const word = wordOfDay(today)
  const prompt = promptOfDay(today)
  const row: EnglishDay = store.extra.english.find((d) => d.date === today) ?? { date: today, wordDone: false, sentence: '', spokenDone: false }
  const [sentence, setSentence] = useState(row.sentence)
  const [listening, setListening] = useState(false)
  const rec = useRef<Recognition | null>(null)
  const canListen = recognitionCtor() !== null
  const streak = englishStreak(store.extra.english, today)

  useEffect(() => () => rec.current?.stop(), [])

  const save = (patch: Partial<EnglishDay>) => {
    const next = { ...row, ...patch }
    const rest = store.extra.english.filter((d) => d.date !== today)
    void store.saveExtra({ english: [...rest, next] })
  }

  const listen = () => {
    const Ctor = recognitionCtor()
    if (!Ctor) return
    if (listening) {
      rec.current?.stop()
      return
    }
    const r = new Ctor()
    r.lang = 'en-IN'
    r.interimResults = false
    r.onresult = (e) => {
      const text = Array.from(e.results).map((alt) => alt[0]?.transcript ?? '').join(' ').trim()
      if (text) setSentence((prev) => (prev ? `${prev} ${text}` : text))
    }
    r.onend = () => setListening(false)
    r.onerror = () => setListening(false)
    rec.current = r
    setListening(true)
    r.start()
  }

  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))

  return (
    <div>
      <SubHeader title={x('english')} subtitle={x('englishLead')} />
      <Card className="mb-4 flex items-center gap-4">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-pop-soft text-pop">
          <span className="font-display text-3xl nums">{streak}</span>
        </div>
        <div>
          <p className="font-medium">{x('streakDays', { n: streak })}</p>
          <div className="mt-2 flex gap-1.5">
            {days.map((d) => {
              const done = store.extra.english.some((e) => e.date === d && e.spokenDone)
              return (
                <div key={d} className="flex flex-col items-center gap-1">
                  <span className={cn('h-3 w-3 rounded-full', done ? 'bg-pop' : 'bg-line')} />
                  <span className="text-[10px] text-muted">{shortWeekday(d, store.settings.lang).slice(0, 2)}</span>
                </div>
              )
            })}
          </div>
        </div>
      </Card>

      <SectionLabel>{x('wordOfDay')}</SectionLabel>
      <Card className="mb-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-display text-3xl">{word.w}</p>
            <p className="mt-1 text-base">{word.ta}</p>
          </div>
          <Button variant="outline" size="icon" aria-label={x('listen')} onClick={() => speak(word.w)}>
            <Volume2 className="h-5 w-5" />
          </Button>
        </div>
        <p className="mt-3 rounded-xl bg-accent-soft/60 p-3 text-sm italic">“{word.ex}”</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => speak(word.ex)}>
            <Volume2 className="h-4 w-4" aria-hidden />
            {x('hearSentence')}
          </Button>
          <Button size="sm" variant={row.wordDone ? 'pop' : 'primary'} onClick={() => save({ wordDone: !row.wordDone })}>
            {row.wordDone ? x('wordLearned') : x('markLearned')}
          </Button>
        </div>
      </Card>

      <SectionLabel>{x('speakTask')}</SectionLabel>
      <Card className="mb-4 flex flex-col gap-3">
        <p className="text-sm text-muted">{x('speakLead')}</p>
        <p className="font-medium">{prompt}</p>
        <TextArea label={x('yourSentence')} value={sentence} onChange={setSentence} placeholder={x('sentencePh')} />
        {canListen ? (
          <Button variant="outline" onClick={listen}>
            {listening ? <MicOff className="h-4 w-4" aria-hidden /> : <Mic className="h-4 w-4" aria-hidden />}
            {listening ? x('stopListening') : x('speakNow')}
          </Button>
        ) : (
          <p className="text-xs text-muted">{x('noSpeech')}</p>
        )}
        <Button
          variant={row.spokenDone ? 'pop' : 'primary'}
          onClick={() => save({ sentence, spokenDone: !row.spokenDone })}
        >
          {row.spokenDone ? x('spokeToday') : x('markSpoken')}
        </Button>
        {row.spokenDone && sentence.trim() !== row.sentence.trim() && (
          <Button variant="outline" size="sm" onClick={() => save({ sentence })}>
            {x('saveSentence')}
          </Button>
        )}
      </Card>
      <p className="text-xs leading-relaxed text-muted">{x('englishTip')}</p>
    </div>
  )
}
