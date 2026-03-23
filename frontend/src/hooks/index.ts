import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import {
  fetchMarketOverview, fetchSectors,
  fetchQuote, fetchFundamentals,
  fetchChart, fetchCompare, fetchNews, searchStocks,
} from '../services/api'
import type { ChartPeriod } from '../types'

// ── 시장 개요 (60초 폴링) ─────────────────────────────────────────────────────
export function useMarketOverview() {
  return useQuery({
    queryKey: ['market', 'overview'],
    queryFn:  fetchMarketOverview,
    refetchInterval: 60_000,
    staleTime:       30_000,
  })
}

// ── 섹터 (5분 폴링) ──────────────────────────────────────────────────────────
export function useSectors() {
  return useQuery({
    queryKey: ['market', 'sectors'],
    queryFn:  fetchSectors,
    refetchInterval: 300_000,
    staleTime:       180_000,
  })
}

// ── 현재가 (30초 폴링) ────────────────────────────────────────────────────────
export function useQuote(ticker: string) {
  return useQuery({
    queryKey: ['quote', ticker],
    queryFn:  () => fetchQuote(ticker),
    enabled:  !!ticker,
    refetchInterval: 30_000,
    staleTime:       15_000,
  })
}

// ── 재무 지표 (4시간 캐시) ────────────────────────────────────────────────────
export function useFundamentals(ticker: string) {
  return useQuery({
    queryKey: ['fundamentals', ticker],
    queryFn:  () => fetchFundamentals(ticker),
    enabled:  !!ticker,
    staleTime: 4 * 60 * 60 * 1000,
  })
}

// ── 차트 데이터 ───────────────────────────────────────────────────────────────
export function useChart(ticker: string, period: ChartPeriod) {
  return useQuery({
    queryKey: ['chart', ticker, period],
    queryFn:  () => fetchChart(ticker, period),
    enabled:  !!ticker,
    staleTime: period === '1D' ? 60_000 : 5 * 60 * 1000,
    refetchInterval: period === '1D' ? 60_000 : undefined,
  })
}

// ── 비교 차트 ─────────────────────────────────────────────────────────────────
export function useCompareChart(tickers: string[], period: ChartPeriod) {
  return useQuery({
    queryKey: ['compare', tickers.join(','), period],
    queryFn:  () => fetchCompare(tickers, period),
    enabled:  tickers.length >= 2,
    staleTime: 5 * 60 * 1000,
  })
}

// ── 뉴스 (5분 캐시) ──────────────────────────────────────────────────────────
export function useNews(ticker: string) {
  return useQuery({
    queryKey: ['news', ticker],
    queryFn:  () => fetchNews(ticker),
    enabled:  !!ticker,
    staleTime: 5 * 60 * 1000,
  })
}

// ── 검색 자동완성 (debounce 300ms) ───────────────────────────────────────────
export function useSearch(query: string) {
  const [debounced, setDebounced] = useState(query)

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 300)
    return () => clearTimeout(t)
  }, [query])

  return useQuery({
    queryKey: ['search', debounced],
    queryFn:  () => searchStocks(debounced),
    enabled:  debounced.trim().length >= 1,
    staleTime: 60 * 60 * 1000,
  })
}
