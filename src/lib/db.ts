import { openDB, type IDBPDatabase } from 'idb'

const DB_NAME = 'dhinam'
const STORE = 'kv'
const LS_KEY = 'dhinam-db-v1'

type Mode = 'idb' | 'local'

let dbPromise: Promise<IDBPDatabase> | null = null
let mode: Mode | null = null

function open(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE)
      },
    })
  }
  return dbPromise
}

async function detect(): Promise<Mode> {
  if (mode) return mode
  try {
    const db = await open()
    await db.get(STORE, '__ping')
    mode = 'idb'
  } catch {
    mode = 'local'
    dbPromise = null
  }
  return mode
}

function readLocal(): Record<string, unknown> {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    return parsed as Record<string, unknown>
  } catch {
    return {}
  }
}

function writeLocal(data: Record<string, unknown>) {
  localStorage.setItem(LS_KEY, JSON.stringify(data))
}

export async function kvGet<T>(key: string): Promise<T | undefined> {
  const current = await detect()
  if (current === 'idb') {
    const db = await open()
    return (await db.get(STORE, key)) as T | undefined
  }
  return readLocal()[key] as T | undefined
}

export async function kvSet(key: string, value: unknown): Promise<void> {
  const current = await detect()
  if (current === 'idb') {
    const db = await open()
    await db.put(STORE, value, key)
    return
  }
  const all = readLocal()
  all[key] = value
  writeLocal(all)
}

export async function storageMode(): Promise<Mode> {
  return detect()
}
