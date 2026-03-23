import axios from 'axios'
import type {
  MarketOverview, SearchResult, StockQuote,
  Fundamentals, ChartData, NewsItem, SectorItem
} from '../types'

const api = axios.create({
  baseURL: 'http://localhost:8000',
  timeout: 15000,
})

// ── Market ────────────────────────────────────────────────────────────────────
export const fetchMarketOverview = (): Promise<MarketOverview> =>
  api.get('/api/market/overview').then(r => r.data)

export const fetchSectors = (): Promise<SectorItem[]> =>
  api.get('/api/market/sectors').then(r => r.data)

// ── Search ────────────────────────────────────────────────────────────────────
export const searchStocks = (q: string): Promise<SearchResult[]> =>
  api.get('/api/search', { params: { q } }).then(r => r.data)

// ── Stock ─────────────────────────────────────────────────────────────────────
export const fetchQuote = (ticker: string): Promise<StockQuote> =>
  api.get(`/api/quote/${ticker}`).then(r => r.data)

export const fetchFundamentals = (ticker: string): Promise<Fundamentals> =>
  api.get(`/api/fundamentals/${ticker}`).then(r => r.data)

export const fetchChart = (ticker: string, period: string): Promise<ChartData> =>
  api.get(`/api/chart/${ticker}`, { params: { period } }).then(r => r.data)

export const fetchCompare = (
  tickers: string[], period: string
): Promise<Record<string, { time: string; value: number }[]>> =>
  api.get('/api/chart/compare', { params: { tickers: tickers.join(','), period } }).then(r => r.data)

export const fetchNews = (ticker: string): Promise<NewsItem[]> =>
  api.get(`/api/news/${ticker}`).then(r => r.data)
