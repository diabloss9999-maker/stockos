// ─── Market / Quote ───────────────────────────────────────────────────────────
export interface MarketItem {
  symbol:    string
  price:     number | null
  prev:      number | null
  change:    number | null
  changePct: number | null
}

export type MarketOverview = Record<string, MarketItem>

// ─── Search ───────────────────────────────────────────────────────────────────
export interface SearchResult {
  symbol:   string
  name:     string
  exchange: string
  type:     string
  sector:   string
}

// ─── Quote Detail ─────────────────────────────────────────────────────────────
export interface StockQuote {
  ticker:   string
  name:     string
  sector:   string
  industry: string
  exchange: string
  currency: string
  logoUrl:  string

  price:     number
  prev:      number
  change:    number
  changePct: number
  open:      number | null
  dayHigh:   number | null
  dayLow:    number | null

  marketState:         string
  preMarketPrice:      number | null
  preMarketChange:     number | null
  preMarketChangePct:  number | null
  postMarketPrice:     number | null
  postMarketChange:    number | null
  postMarketChangePct: number | null

  marketCap:  number | null
  volume:     number | null
  avgVolume:  number | null
  week52High: number | null
  week52Low:  number | null
  beta:       number | null
}

// ─── Fundamentals ─────────────────────────────────────────────────────────────
export interface Fundamentals {
  ticker: string

  trailingPE:  number | null
  forwardPE:   number | null
  psr:         number | null
  pbr:         number | null
  trailingEps: number | null
  forwardEps:  number | null
  evToRevenue: number | null
  evToEbitda:  number | null

  revenueGrowth:    number | null
  earningsGrowth:   number | null
  grossMargins:     number | null
  operatingMargins: number | null
  profitMargins:    number | null
  roe:              number | null
  roa:              number | null

  dividendYield:  number | null
  dividendRate:   number | null
  exDividendDate: string | null
  payoutRatio:    number | null

  earningsDate:  string | null
  earningsDday:  number | null

  targetMean:     number | null
  targetHigh:     number | null
  targetLow:      number | null
  upside:         number | null
  recommendation: string
  numAnalysts:    number | null

  revenue:         number | null
  netIncome:       number | null
  totalCash:       number | null
  totalDebt:       number | null
  debtToEquity:    number | null
  currentRatio:    number | null
  freeCashflow:    number | null
  sharesOutstanding: number | null

  longBusinessSummary: string
}

// ─── Chart ────────────────────────────────────────────────────────────────────
export interface Candle {
  time:  string
  open:  number
  high:  number
  low:   number
  close: number
}

export interface VolumeBar {
  time:  string
  value: number
  color: string
}

export interface ChartData {
  ticker:  string
  period:  string
  candles: Candle[]
  volumes: VolumeBar[]
}

export type ChartPeriod = "1D" | "5D" | "1M" | "6M" | "1Y" | "5Y"
export type ChartType   = "candle" | "line"

// ─── News ─────────────────────────────────────────────────────────────────────
export interface NewsItem {
  title:     string
  publisher: string
  link:      string
  time:      number
  thumbnail: string | null
}

// ─── Sector ───────────────────────────────────────────────────────────────────
export interface SectorItem {
  sector:    string
  symbol:    string
  changePct: number | null
}

// ─── Watchlist ────────────────────────────────────────────────────────────────
export interface WatchlistItem {
  ticker:    string
  addedAt:   number
  avgCost?:  number  // 평단가 (선택)
  quantity?: number  // 보유 수량 (선택)
}
