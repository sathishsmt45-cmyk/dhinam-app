export function parseOptionalNumber(raw: string): number | null {
  const trimmed = raw.replace(/,/g, '').trim()
  if (!trimmed) return null
  const n = Number(trimmed)
  if (!Number.isFinite(n)) return null
  return n
}

export function parsePositive(raw: string): number | null {
  const n = parseOptionalNumber(raw)
  if (n === null || n <= 0) return null
  return Math.round(n * 100) / 100
}

export function parseNonNegative(raw: string): number | null {
  const n = parseOptionalNumber(raw)
  if (n === null || n < 0) return null
  return Math.round(n * 100) / 100
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10
}
