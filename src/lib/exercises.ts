import type { Exercise } from '../types'

export const EXERCISES: Exercise[] = [
  {
    id: 'push-ups',
    name: 'Push-ups',
    nameTa: 'புஷ்-அப்',
    muscle: 'chest',
    tip: 'Hands under shoulders, body in one line. Lower until elbows are near 90°, then push the floor away.',
    track: 'reps',
    kcalPerRep: 0.45,
    met: 3.8,
    videoId: 'IODxDxX7oi4',
    custom: false,
  },
  {
    id: 'squats',
    name: 'Squats',
    nameTa: 'குந்துகை',
    muscle: 'legs',
    tip: 'Feet about shoulder-width. Sit hips back and down, knees track over toes, then drive the floor away.',
    track: 'reps',
    kcalPerRep: 0.5,
    met: 5,
    videoId: 'gcNh17Ckjgg',
    custom: false,
  },
  {
    id: 'pull-ups',
    name: 'Pull-ups',
    nameTa: 'புல்-அப்',
    muscle: 'back',
    tip: 'Dead hang, then pull elbows toward your ribs until the chin clears the bar. Lower slowly. Negatives count.',
    track: 'reps',
    kcalPerRep: 1,
    met: 8,
    videoId: 'eGo4IYlbE5g',
    custom: false,
  },
  {
    id: 'plank',
    name: 'Plank',
    nameTa: 'பிளாங்க்',
    muscle: 'core',
    tip: 'Forearms under shoulders, ribs tucked, glutes tight. Do not let the hips sag or pike up.',
    track: 'duration',
    met: 3.3,
    videoId: '6LqqeBtFn9M',
    custom: false,
  },
  {
    id: 'lunges',
    name: 'Lunges',
    nameTa: 'லஞ்ச்',
    muscle: 'legs',
    tip: 'Step forward and lower until both knees are near 90°. Push back through the front heel.',
    track: 'reps',
    kcalPerRep: 0.5,
    met: 5,
    videoId: '1cS-6KsJW9g',
    custom: false,
  },
  {
    id: 'burpees',
    name: 'Burpees',
    nameTa: 'பர்பீ',
    muscle: 'full',
    tip: 'Squat, jump or step to a plank, hop back in, then stand. Step the feet if jumping bothers the knees.',
    track: 'reps',
    kcalPerRep: 1.1,
    met: 8,
    videoId: 'xQdyIrSSFnE',
    custom: false,
  },
  {
    id: 'running',
    name: 'Running',
    nameTa: 'ஓட்டம்',
    muscle: 'cardio',
    tip: 'Short quiet steps under your hips. Keep a pace where you can still speak in short sentences.',
    track: 'duration',
    met: 8.3,
    videoId: 'u5EMsxkfswA',
    custom: false,
  },
  {
    id: 'skipping',
    name: 'Skipping',
    nameTa: 'ஸ்கிப்பிங்',
    muscle: 'cardio',
    tip: 'Soft jumps on the balls of the feet. Turn the rope with the wrists, not the shoulders.',
    track: 'duration',
    met: 11,
    videoId: 'u3zgHI8QnqE',
    custom: false,
  },
  {
    id: 'cycling',
    name: 'Cycling',
    nameTa: 'சைக்கிள்',
    muscle: 'cardio',
    tip: 'Steady cadence, light grip, knees pointing forward. Add time before you add speed.',
    track: 'duration',
    met: 7.5,
    videoId: 'hPcR6MQ5dJo',
    custom: false,
  },
  {
    id: 'walking',
    name: 'Walking',
    nameTa: 'நடை',
    muscle: 'cardio',
    tip: 'Brisk enough to feel warm, arms swinging. A walk counts, including on rest days if you want one.',
    track: 'duration',
    met: 3.8,
    videoId: 'nmvVfgrExAg',
    custom: false,
  },
  {
    id: 'yoga',
    name: 'Yoga',
    nameTa: 'யோகா',
    muscle: 'mobility',
    tip: 'Breathe through the nose and move slowly. Stop before a stretch becomes pain.',
    track: 'duration',
    met: 2.5,
    videoId: 'z-fJTXyLxlc',
    custom: false,
  },
  {
    id: 'pike-push-ups',
    name: 'Pike push-ups',
    nameTa: 'பைக் புஷ்-அப்',
    muscle: 'shoulders',
    tip: 'Hips high in an inverted V. Bend the elbows so the top of the head aims between the hands.',
    track: 'reps',
    kcalPerRep: 0.55,
    met: 4,
    videoId: 'lIZ_C4VJnmc',
    custom: false,
  },
  {
    id: 'glute-bridge',
    name: 'Glute bridge',
    nameTa: 'க்ளூட் பிரிட்ஜ்',
    muscle: 'legs',
    tip: 'Lie on your back, feet flat. Drive through the heels and squeeze the glutes at the top.',
    track: 'reps',
    kcalPerRep: 0.35,
    met: 3.5,
    videoId: 'PhTDzR0TpZs',
    custom: false,
  },
  {
    id: 'jumping-jacks',
    name: 'Jumping jacks',
    nameTa: 'ஜம்பிங் ஜாக்',
    muscle: 'cardio',
    tip: 'Land softly with a slight bend in the knees. Keep a pace you can hold.',
    track: 'either',
    kcalPerRep: 0.2,
    met: 7,
    videoId: 'nGaXj3kkmrU',
    custom: false,
  },
  {
    id: 'mountain-climbers',
    name: 'Mountain climbers',
    nameTa: 'மவுன்டன் கிளைம்பர்',
    muscle: 'core',
    tip: 'High plank, drive one knee in at a time. Keep the hips steady and do not bounce.',
    track: 'either',
    kcalPerRep: 0.15,
    met: 8,
    videoId: 'cnyTQDSE884',
    custom: false,
  },
  {
    id: 'crunches',
    name: 'Crunches',
    nameTa: 'க்ரஞ்ச்',
    muscle: 'core',
    tip: 'Low back stays down. Curl the ribs toward the hips and exhale as you lift.',
    track: 'reps',
    kcalPerRep: 0.25,
    videoId: 'MKmrqcoCZ-M',
    custom: false,
  },
  {
    id: 'superman',
    name: 'Superman',
    nameTa: 'சூப்பர்மேன்',
    muscle: 'back',
    tip: 'Lie face down, lift chest and legs a little, hold a second, then lower with control.',
    track: 'reps',
    kcalPerRep: 0.3,
    videoId: 'J9zXkxUAfUA',
    custom: false,
  },
  {
    id: 'calf-raises',
    name: 'Calf raises',
    nameTa: 'கால் ரேஸ்',
    muscle: 'legs',
    tip: 'Rise onto the balls of the feet, pause, and lower slowly. Hold a wall if you need balance.',
    track: 'reps',
    kcalPerRep: 0.2,
    videoId: 'nnPGrBLNlaw',
    custom: false,
  },
]

export function exerciseById(list: Exercise[], id: string): Exercise | undefined {
  return list.find((item) => item.id === id)
}

const YT_ID = /^[A-Za-z0-9_-]{11}$/

/** Pull a YouTube video id out of a pasted link, or null when it is not a YouTube link. */
export function youtubeIdFromUrl(raw: string | undefined): string | null {
  const text = (raw ?? '').trim()
  if (!text) return null
  if (YT_ID.test(text)) return text
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`)
    const host = url.hostname.replace(/^www\.|^m\./, '')
    let id: string | null = null
    if (host === 'youtu.be') id = url.pathname.split('/')[1] ?? null
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (url.pathname === '/watch') id = url.searchParams.get('v')
      else {
        const [, kind, value] = url.pathname.split('/')
        if (kind === 'shorts' || kind === 'embed' || kind === 'live') id = value ?? null
      }
    }
    return id && YT_ID.test(id) ? id : null
  } catch {
    return null
  }
}

export function youtubeSearchUrl(exercise: Pick<Exercise, 'name'>): string {
  const query = encodeURIComponent(`how to do ${exercise.name} proper form`).replace(/%20/g, '+')
  return `https://www.youtube.com/results?search_query=${query}`
}

export interface ExerciseVideoInfo {
  /** Embeddable YouTube id, when we have a real one. */
  embedId: string | null
  /** Where the "Open on YouTube" link goes. */
  openUrl: string
  /** True when openUrl is only a YouTube search, not a specific video. */
  isSearch: boolean
}

export function videoInfo(exercise: Exercise): ExerciseVideoInfo {
  const embedId = exercise.videoId ?? youtubeIdFromUrl(exercise.videoUrl)
  if (embedId) return { embedId, openUrl: `https://www.youtube.com/watch?v=${embedId}`, isSearch: false }
  const custom = exercise.videoUrl?.trim()
  if (custom && /^https?:\/\//i.test(custom)) return { embedId: null, openUrl: custom, isSearch: false }
  return { embedId: null, openUrl: youtubeSearchUrl(exercise), isSearch: true }
}
