import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X, Clock, Star, TrendingUp, Command } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSearch } from '../../hooks'
import { useSearchStore, useWatchlistStore } from '../../stores'
import { changeColor, changeBadgeClass, fmt } from '../../utils/format'

interface Props {
  mode?: 'hero' | 'compact'
}

const POPULAR = ['NVDA', 'AAPL', 'TSLA', 'MSFT', 'AMZN', 'PLTR', 'META', 'GOOG']

export default function SearchBar({ mode = 'hero' }: Props) {
  const [query,     setQuery]     = useState('')
  const [isOpen,    setIsOpen]    = useState(false)
  const [activeIdx, setActiveIdx] = useState(-1)
  const inputRef   = useRef<HTMLInputElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const navigate   = useNavigate()

  const { data: results = [], isLoading } = useSearch(query)
  const { history, push: pushHistory }    = useSearchStore()
  const { items: watchlist }              = useWatchlistStore()

  // Cmd+K 글로벌 단축키
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        setIsOpen(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // 바깥 클릭 닫기
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSelect = useCallback((ticker: string) => {
    pushHistory(ticker)
    setQuery('')
    setIsOpen(false)
    setActiveIdx(-1)
    navigate(`/stock/${ticker}`)
  }, [navigate, pushHistory])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const list = query ? results : []
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx(i => Math.min(i + 1, list.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx(i => Math.max(i - 1, -1))
    } else if (e.key === 'Enter') {
      if (activeIdx >= 0 && list[activeIdx]) {
        handleSelect(list[activeIdx].symbol)
      } else if (query.trim()) {
        handleSelect(query.trim().toUpperCase())
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false)
      setQuery('')
    }
  }

  const isWatchlisted = (ticker: string) =>
    watchlist.some(w => w.ticker === ticker.toUpperCase())

  const isHero = mode === 'hero'

  return (
    <div ref={wrapperRef} className={`relative ${isHero ? 'w-full max-w-2xl' : 'w-72'}`}>
      {/* ── 입력창 ── */}
      <div className={`
        flex items-center gap-3 bg-card border border-border rounded-xl
        transition-all duration-200
        focus-within:border-accent focus-within:shadow-glow
        ${isHero ? 'px-5 py-4' : 'px-3 py-2.5'}
      `}>
        <Search
          size={isHero ? 20 : 16}
          className="text-textDim shrink-0 transition-colors focus-within:text-accent"
        />
        <input
          ref={inputRef}
          value={query}
          onChange={e => { setQuery(e.target.value); setIsOpen(true); setActiveIdx(-1) }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={isHero
            ? 'AAPL, NVDA, Tesla... 티커 또는 회사명 검색'
            : '검색  ⌘K'
          }
          className={`
            flex-1 bg-transparent text-text placeholder-textDim outline-none
            font-sans
            ${isHero ? 'text-base' : 'text-sm'}
          `}
          autoComplete="off"
          spellCheck={false}
        />
        {query ? (
          <button
            onClick={() => { setQuery(''); setIsOpen(false) }}
            className="text-textDim hover:text-text transition-colors"
          >
            <X size={15} />
          </button>
        ) : (
          <div className="hidden sm:flex items-center gap-1 text-textDim">
            <kbd className="text-[10px] border border-border rounded px-1.5 py-0.5 font-mono flex items-center gap-0.5">
              <Command size={9} /> K
            </kbd>
          </div>
        )}
      </div>

      {/* ── 드롭다운 ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full mt-2 w-full bg-card border border-border rounded-xl shadow-dropdown z-50 overflow-hidden"
            style={{ minWidth: isHero ? undefined : '320px' }}
          >
            {/* 빈 쿼리: 최근 검색 + 인기 종목 */}
            {!query && (
              <>
                {history.length > 0 && (
                  <div className="p-2">
                    <div className="section-label px-3 pt-2">최근 검색</div>
                    {history.slice(0, 5).map(ticker => (
                      <button
                        key={ticker}
                        onClick={() => handleSelect(ticker)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-subtle/40 text-left transition-colors group"
                      >
                        <Clock size={13} className="text-textDim shrink-0" />
                        <span className="font-mono font-semibold text-sm text-accent">{ticker}</span>
                        {isWatchlisted(ticker) && <Star size={11} className="text-gold fill-gold ml-auto" />}
                      </button>
                    ))}
                  </div>
                )}
                <div className="p-2 border-t border-border/50">
                  <div className="section-label px-3 pt-2">인기 종목</div>
                  <div className="grid grid-cols-4 gap-1 px-2 pb-2">
                    {POPULAR.map(t => (
                      <button
                        key={t}
                        onClick={() => handleSelect(t)}
                        className="text-center py-1.5 px-2 rounded-lg hover:bg-accent/10 hover:text-accent font-mono text-xs font-semibold text-textDim transition-colors"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* 검색 결과 */}
            {query && (
              <div className="p-2">
                {isLoading && (
                  <div className="px-3 py-4 text-sm text-textDim text-center">
                    <div className="animate-pulse">검색 중...</div>
                  </div>
                )}
                {!isLoading && results.length === 0 && (
                  <div className="px-3 py-4 text-sm text-textDim text-center">
                    <TrendingUp size={20} className="mx-auto mb-1 opacity-40" />
                    <p>"{query}" 결과 없음</p>
                    <button
                      onClick={() => handleSelect(query.toUpperCase())}
                      className="mt-2 text-accent text-xs hover:underline"
                    >
                      {query.toUpperCase()} 로 직접 검색 →
                    </button>
                  </div>
                )}
                {!isLoading && results.map((r, i) => (
                  <button
                    key={r.symbol}
                    onClick={() => handleSelect(r.symbol)}
                    className={`
                      w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors
                      ${activeIdx === i ? 'bg-accent/10' : 'hover:bg-subtle/40'}
                    `}
                  >
                    <span className="font-mono font-bold text-sm text-accent w-16 shrink-0">{r.symbol}</span>
                    <span className="text-text text-sm truncate flex-1">{r.name}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      {r.type && <span className="text-[10px] text-textDim">{r.type}</span>}
                      {isWatchlisted(r.symbol) && <Star size={11} className="text-gold fill-gold" />}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
