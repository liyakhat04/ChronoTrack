import { create } from 'zustand'
import type { HistoryItem } from '@/types'
import { deleteHistory, getHistory } from '@/lib/mockApi'

type HistoryState = {
  items: HistoryItem[]
  loading: boolean
  error?: string
  fetch: () => Promise<void>
  remove: (id: string) => Promise<void>
  add: (item: HistoryItem) => void
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  items: [],
  loading: false,
  async fetch() {
    set({ loading: true, error: undefined })
    try {
      const items = await getHistory()
      set({ items })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load history' })
    } finally {
      set({ loading: false })
    }
  },
  async remove(id) {
    set({ loading: true })
    try {
      const items = await deleteHistory(id)
      set({ items })
    } finally {
      set({ loading: false })
    }
  },
  add(item) {
    set({ items: [item, ...get().items].slice(0, 50) })
  },
}))

