import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus, Activity } from 'lucide-react'
import SearchBar from '../components/search/SearchBar'
import { useMarketOverview, useSectors } from '../hooks'
import { fmt, changeColor } from '../utils/format'

// ── 시장 카드 ─────────────────────────────────────────────────────────────────
function MarketCard({ label, item, onClick }: { label: string; item: any; onClick?: () => void }) {
  const pct = item?.changePct ?? null
  const isUp = pct != null && pct > 0
  const isDn = pct != null && pct < 0

  return (
    <motion.div
      whileHover={{ y: -2 }}
      onClick={onClick}
      className={`card p-4 cursor-pointer hover:border-accent/40 transition-all ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="text-[10px] text-textDim font-semibold uppercase tracking-wide mb-1">{label}</div>
      <div className="font-mono font-bold text-lg text-text mb-1">
        {item?.price != null ? (
          label === '₩/USD'
            ? `₩${Math.round(item.price).toLocaleString()}`
            : label === '10Y 금리'
              ? `${item.price.toFixed(2)}%`
              : item.price >= 100
                ? item.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                : item.price.toFixed(2)
        ) : <span className="skeleton w-16 h-5 inline-block" />}
      </div>
      {pct != null ? (
        <div className={`flex items-center gap-1 text-xs font-mono font-medium ${changeColor(pct)}`}>
          {isUp ? <TrendingUp size={12} /> : isDn ? <TrendingDown size={12} /> : <Minus size={12} />}
          {fmt.pct(pct)}
        </div>
      ) : <div className="skeleton h-4 w-12" />}
    </motion.div>
  )
}

// ── 섹터 히트맵 ───────────────────────────────────────────────────────────────
function SectorHeatmap() {
  const { data: sectors, isLoading } = useSectors()
  const navigate = useNavigate()

  if (isLoading) {
    return (
      <div className="grid grid-cols-4 gap-2">
        {Array(11).fill(0).map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-4 gap-2">
      {(sectors ?? []).map(s => {
        const pct = s.changePct
        const intensity = pct == null ? 0 : Math.min(Math.abs(pct) / 3, 1)
        const bg = pct == null
          ? 'rgba(30,37,51,0.5)'
          : pct > 0
            ? `rgba(0,217,126,${0.05 + intensity * 0.25})`
            : `rgba(255,77,106,${0.05 + intensity * 0.25})`

        return (
          <motion.button
            key={s.sector}
            whileHover={{ scale: 1.02 }}
            onClick={() => navigate(`/stock/${s.symbol}`)}
            className="rounded-xl border border-border p-3 text-left transition-all hover:border-accent/30"
            style={{ background: bg }}
          >
            <div className="text-[11px] text-textDim font-medium mb-1 truncate">{s.sector}</div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-textDim">{s.symbol}</span>
              <span className={`font-mono text-xs font-bold ${changeColor(pct)}`}>
                {pct != null ? fmt.pct(pct) : '—'}
              </span>
            </div>
          </motion.button>
        )
      })}
    </div>
  )
}

// ── 홈 페이지 ─────────────────────────────────────────────────────────────────
const MARKET_CARDS = [
  ['S&P 500',  'SP500'],
  ['Nasdaq',   'NASDAQ'],
  ['Dow',      'DOW'],
  ['Russell 2K','RUSSELL2K'],
  ['VIX',      'VIX'],
  ['10Y 금리', 'US10Y'],
  ['SPY',      'SPY'],
  ['QQQ',      'QQQ'],
  ['SOXX',     'SOXX'],
  ['₩/USD',    'USDKRW'],
] as const

export default function HomePage() {
  const { data: market } = useMarketOverview()
  const navigate = useNavigate()

  return (
    <div className="max-w-[1200px] mx-auto px-4 pb-16">

      {/* ── 히어로 검색 섹션 ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center pt-12 pb-10"
      >
        <div className="flex items-center gap-2 mb-5">
          <Activity size={18} className="text-accent" />
          <span className="text-xs font-semibold text-textDim uppercase tracking-widest">US Stock Dashboard</span>
        </div>
        <h1 className="font-display font-bold text-5xl text-text text-center mb-3 leading-tight">
          미국주식을<br className="sm:hidden" /> 한눈에
        </h1>
        <p className="text-textDim text-center mb-8 max-w-md">
          티커 하나로 시장 현황, 핵심 지표, 차트, 뉴스까지
        </p>
        <SearchBar mode="hero" />
        <p className="mt-3 text-[11px] text-textDim">
          예시: AAPL · NVDA · PLTR · TSLA · MSFT
        </p>
      </motion.div>

      {/* ── 시장 지수 카드 그리드 ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.4 }}
      >
        <div className="section-label">📊 시장 현황</div>
        <div className="grid grid-cols-5 gap-3 mb-8">
          {MARKET_CARDS.map(([label, key]) => (
            <MarketCard
              key={key}
              label={label}
              item={market?.[key]}
              onClick={() => {
                const sym = market?.[key]?.symbol
                if (sym && !sym.startsWith('^') && sym !== 'KRW=X') navigate(`/stock/${sym}`)
              }}
            />
          ))}
        </div>
      </motion.div>

      {/* ── 섹터 히트맵 ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.4 }}
      >
        <div className="section-label">🗺️ 섹터 현황</div>
        <SectorHeatmap />
      </motion.div>
    </div>
  )
}
