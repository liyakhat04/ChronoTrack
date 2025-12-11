import { buildPrediction } from './prediction'
import { loadFromStorage, saveToStorage } from './storage'
import type { HistoryItem, PredictionRequest } from '@/types'

const STORAGE_KEY = 'chronotrack-history'

const sleep = (min = 800, max = 1200) =>
  new Promise((resolve) => setTimeout(resolve, Math.random() * (max - min) + min))

function persistHistory(entries: HistoryItem[]) {
  saveToStorage(STORAGE_KEY, entries)
}

function currentHistory(): HistoryItem[] {
  return loadFromStorage<HistoryItem[]>(STORAGE_KEY, [])
}

export async function predict(payload: PredictionRequest): Promise<HistoryItem> {
  await sleep()
  const prediction = buildPrediction(payload)
  const entry: HistoryItem = {
    ...prediction,
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    createdAt: new Date().toISOString(),
    material: payload.material,
    location: payload.location?.name ?? 'N/A',
  }
  const history = currentHistory()
  history.unshift(entry)
  persistHistory(history.slice(0, 50))
  return entry
}

export async function getHistory(): Promise<HistoryItem[]> {
  await sleep(300, 650)
  return currentHistory()
}

export async function deleteHistory(id: string) {
  await sleep(200, 400)
  const next = currentHistory().filter((item) => item.id !== id)
  persistHistory(next)
  return next
}

