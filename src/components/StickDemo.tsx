import { useEffect, useRef, useState } from 'react'
import type { Pose, Scene } from '../lib/demoSteps'

const KEYS: (keyof Pose)[] = ['head', 'neck', 'hip', 'eA', 'hA', 'eB', 'hB', 'kA', 'fA', 'kB', 'fB']

function ease(t: number) {
  return t * t * (3 - 2 * t)
}

export function blend(a: Pose, b: Pose, t: number): Pose {
  const out = {} as Pose
  for (const key of KEYS) {
    out[key] = [a[key][0] + (b[key][0] - a[key][0]) * t, a[key][1] + (b[key][1] - a[key][1]) * t]
  }
  return out
}

/** Smoothly loops through the poses. Paused shows the first pose. */
export function StickDemo({ poses, scene, ms, playing, label }: { poses: Pose[]; scene: Scene; ms: number; playing: boolean; label: string }) {
  const [pose, setPose] = useState<Pose>(poses[0]!)
  const clock = useRef(0)

  useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      clock.current += Math.max(0, now - last)
      last = now
      const total = poses.length
      const pos = Math.max(0, clock.current / ms) % total
      const index = Math.floor(pos)
      setPose(blend(poses[index]!, poses[(index + 1) % total]!, ease(pos - index)))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, poses, ms])

  const line = (a: [number, number], b: [number, number], far = false) => (
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--accent)" strokeWidth={6} strokeLinecap="round" opacity={far ? 0.5 : 1} />
  )
  return (
    <svg viewBox="0 0 240 160" className="h-full w-full" role="img" aria-label={label}>
      <line x1="10" y1="148" x2="230" y2="148" stroke="var(--line)" strokeWidth="3" strokeLinecap="round" />
      {scene === 'bike' && (
        <g stroke="var(--muted)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="66" cy="120" r="26" />
          <circle cx="174" cy="120" r="26" />
          <path d="M66 120 L98 78 L150 78 L174 120 M98 78 L112 122 L150 78 M150 78 L156 78" />
          <path d="M90 74 L104 74" />
        </g>
      )}
      {line(pose.neck, pose.eB, true)}
      {line(pose.eB, pose.hB, true)}
      {line(pose.hip, pose.kB, true)}
      {line(pose.kB, pose.fB, true)}
      {line(pose.neck, pose.hip)}
      {line(pose.hip, pose.kA)}
      {line(pose.kA, pose.fA)}
      {line(pose.neck, pose.eA)}
      {line(pose.eA, pose.hA)}
      <circle cx={pose.head[0]} cy={pose.head[1]} r="11" fill="var(--card)" stroke="var(--pop)" strokeWidth="6" />
    </svg>
  )
}
