import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Star, Plus, Trash2, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useUIStore, useWatchlistStore } from '../../stores'
import { useQuote } from '../../hooks'
import { fmt, changeColor } from '../../utils/format'

// 개별 종목 행 — 개별 폴링
function WatchlistRow({ ticker, onRemove }: { ticker: string; onRemove: () => void }) {
  const { data } = useQuote(ticker)
  const navigate = useNavigate()
  const params   = useParams()
  const isActive = params.ticker?.toUpperCase() === ticker

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -8 }}
      className={`
        group flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer
        transition-colors border
        ${isActive
          ? 'bg-accent/10 border-accent/30'
          : 'border-transparent hover:bg-card hover:border-border'
        }
      `}
      onClick={() => navigate(`/stock/${ticker}`)}
    >
      <div className="flex flex-col gap-0.5 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="font-mono font-bold text-sm text-text">{ticker}</span>
          {data?.changePct != null && (
            <span className={`text-[10px] ${changeColor(data.changePct)}`}>
              {data.changePct > 0 ? <TrendingUp size={10} /> : data.changePct < 0 ? <TrendingDown size={10} /> : <Minus size={10} />}
            </span>
          )}
        </div>
        {data && (
          <span className="text-[10px] text-textDim truncate max-w-[90px]">
            {data.name.split(' ').slice(0, 3).join(' ')}
          </span>
        )}
      </div>

      <div className="flex flex-col items-end gap-0.5 ml-2 shrink-0">
        <span className="font-mono text-sm font-semibold text-text">
          {data ? fmt.price(data.price) : <span className="skeleton w-12 h-4 inline-block" />}
        </span>
        {data && (
          <span className={`font-mono text-[11px] font-medium ${changeColor(data.changePct)}`}>
            {fmt.pct(data.changePct)}
          </span>
        )}
      </div>

      <button
        onClick={e => { e.stopPropagation(); onRemove() }}
        className="ml-2 opacity-0 group-hover:opacity-100 text-textDim hover:text-down transition-all p-1"
      >
        <Trash2 size={12} />
      </button>
    </motion.div>
  )
}

// ── 관심종목 추가 인풋 ────────────────────────────────────────────────────────
function AddTicker({ onAdd }: { onAdd: (t: string) => void }) {
  const [val, setVal] = useState('')
  const submit = () => {
    if (val.trim()) { onAdd(val.trim().toUpperCase()); setVal('') }
  }
  return (
    <div className="flex items-center gap-2 px-3 mt-2">
      <input
        value={val}
        onChange={e => setVal(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && submit()}
        placeholder="티커 추가 (예: NVDA)"
        className="flex-1 bg-card border border-border rounded-lg px-3 py-1.5 text-xs text-text placeholder-textDim outline-none focus:border-accent font-mono"
      />
      <button
        onClick={submit}
        className="p-1.5 bg-accent/20 hover:bg-accent/30 text-accent rounded-lg transition-colors"
      >
        <Plus size={14} />
      </button>
    </div>
  )
}

// ── 메인 사이드바 ─────────────────────────────────────────────────────────────
export default function Sidebar() {
  const { sidebarOpen } = useUIStore()
  const { items, add, remove } = useWatchlistStore()

  return (
    <AnimatePresence>
      {sidebarOpen && (
        <motion.aside
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 220, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
          className="fixed left-0 bg-surface border-r border-border overflow-hidden z-40 flex flex-col"
          style={{ top: '108px', bottom: 0 }}
        >
          <div className="flex-1 overflow-y-auto p-3">
            {/* 헤더 */}
            <div className="flex items-center gap-2 px-1 mb-3">
              <Star size={13} className="text-gold fill-gold" />
              <span className="section-label mb-0">관심종목</span>
              <span className="ml-auto text-[10px] text-textDim bg-card px-1.5 py-0.5 rounded-full font-mono">
                {items.length}
              </span>
            </div>

            {/* 종목 리스트 */}
            <div className="space-y-0.5">
              <AnimatePresence>
                {items.map(item => (
                  <WatchlistRow
                    key={item.ticker}
                    ticker={item.ticker}
                    onRemove={() => remove(item.ticker)}
                  />
                ))}
              </AnimatePresence>
              {items.length === 0 && (
                <div className="text-center py-6 text-textDim text-xs">
                  <Star size={20} className="mx-auto mb-2 opacity-30" />
                  <p>관심종목이 없습니다</p>
                </div>
              )}
            </div>

            {/* 추가 */}
            <AddTicker onAdd={add} />
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
