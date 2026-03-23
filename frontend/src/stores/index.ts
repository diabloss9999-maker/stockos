import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { WatchlistItem } from '../types'

// ─── Watchlist Store ──────────────────────────────────────────────────────────
interface WatchlistState {
  items: WatchlistItem[]
  add:    (ticker: string) => void
  remove: (ticker: string) => void
  update: (ticker: string, data: Partial<WatchlistItem>) => void
  has:    (ticker: string) => boolean
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      items: [
        { ticker: 'AAPL',  addedAt: Date.now() },
        { ticker: 'NVDA',  addedAt: Date.now() },
        { ticker: 'PLTR',  addedAt: Date.now() },
        { ticker: 'TSLA',  addedAt: Date.now() },
        { ticker: 'MSFT',  addedAt: Date.now() },
      ],
      add: (ticker) => {
        if (get().has(ticker)) return
        set(s => ({ items: [...s.items, { ticker: ticker.toUpperCase(), addedAt: Date.now() }] }))
      },
      remove: (ticker) =>
        set(s => ({ items: s.items.filter(i => i.ticker !== ticker.toUpperCase()) })),
      update: (ticker, data) =>
        set(s => ({
          items: s.items.map(i =>
            i.ticker === ticker.toUpperCase() ? { ...i, ...data } : i
          )
        })),
      has: (ticker) =>
        get().items.some(i => i.ticker === ticker.toUpperCase()),
    }),
    { name: 'stockapp-watchlist' }
  )
)

// ─── Search History Store ─────────────────────────────────────────────────────
interface SearchState {
  history: string[]
  push:  (ticker: string) => void
  clear: () => void
}

export const useSearchStore = create<SearchState>()(
  persist(
    (set) => ({
      history: [],
      push: (ticker) =>
        set(s => ({
          history: [ticker.toUpperCase(), ...s.history.filter(h => h !== ticker.toUpperCase())].slice(0, 20)
        })),
      clear: () => set({ history: [] }),
    }),
    { name: 'stockapp-search-history' }
  )
)

// ─── UI Store ─────────────────────────────────────────────────────────────────
interface UIState {
  sidebarOpen:    boolean
  compareMode:    boolean
  compareTickers: string[]
  toggleSidebar:  () => void
  setCompareMode: (v: boolean) => void
  addCompare:     (ticker: string) => void
  removeCompare:  (ticker: string) => void
  clearCompare:   () => void
}

export const useUIStore = create<UIState>((set, get) => ({
  sidebarOpen:    true,
  compareMode:    false,
  compareTickers: [],
  toggleSidebar:  () => set(s => ({ sidebarOpen: !s.sidebarOpen })),
  setCompareMode: (v) => set({ compareMode: v }),
  addCompare: (ticker) => {
    const tickers = get().compareTickers
    if (tickers.includes(ticker) || tickers.length >= 3) return
    set({ compareTickers: [...tickers, ticker] })
  },
  removeCompare: (ticker) =>
    set(s => ({ compareTickers: s.compareTickers.filter(t => t !== ticker) })),
  clearCompare: () => set({ compareTickers: [], compareMode: false }),
}))
