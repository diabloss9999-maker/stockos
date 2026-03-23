import { useNavigate } from 'react-router-dom'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useMarketOverview } from '../../hooks'
import { useUIStore } from '../../stores'
import { fmt, changeColor } from '../../utils/format'
import SearchBar from '../search/SearchBar'

const DISPLAY_ORDER = [
  ['S&P 500',    'SP500'],
  ['Nasdaq',     'NASDAQ'],
  ['Dow',        'DOW'],
  ['Russell 2K', 'RUSSELL2K'],
  ['VIX',        'VIX'],
  ['10Y',        'US10Y'],
  ['SPY',        'SPY'],
  ['QQQ',        'QQQ'],
  ['SOXX',       'SOXX'],
  ['IWM',        'IWM'],
  ['₩/USD',      'USDKRW'],
] as const

export default function TopBar() {
  const { data: market } = useMarketOverview()
  const { sidebarOpen, toggleSidebar } = useUIStore()
  const navigate = useNavigate()

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface border-b border-border" style={{ height: '108px' }}>

      {/* ── 티커 테이프 ── */}
      <div className="bg-bg border-b border-border/50 overflow-hidden" style={{ height: '36px' }}>
        <div className="flex items-center h-full">
          <div className="animate-ticker-tape flex items-center gap-0 whitespace-nowrap">
            {/* 두 번 반복 = seamless loop */}
            {[...Array(2)].map((_, rep) => (
              <span key={rep} className="flex items-center">
                {DISPLAY_ORDER.map(([label, key]) => {
                  const item = market?.[key]
                  const pct  = item?.changePct ?? null
                  const col  = changeColor(pct)
                  return (
                    <span
                      key={`${rep}-${key}`}
                      className="flex items-center gap-2 px-5 border-r border-border/30 cursor-pointer hover:bg-card/50 transition-colors h-9"
                      onClick={() => {
                        const sym = item?.symbol
                        if (sym && !sym.startsWith('^') && sym !== 'KRW=X') navigate(`/stock/${sym}`)
                      }}
                    >
                      <span className="text-textDim text-[11px] font-semibold tracking-wide">{label}</span>
                      <span className="font-mono text-[12px] font-medium text-text">
                        {item?.price != null ? (
                          key === 'USDKRW'
                            ? `₩${item.price.toLocaleString('en-US', { maximumFractionDigits: 0 })}`
                            : key === 'US10Y'
                              ? `${item.price.toFixed(2)}%`
                              : item.price >= 100
                                ? item.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                                : item.price.toFixed(2)
                        ) : '—'}
                      </span>
                      {pct != null && (
                        <span className={`text-[11px] font-mono ${col}`}>
                          {fmt.pct(pct)}
                        </span>
                      )}
                    </span>
                  )
                })}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── 네비게이션 바 ── */}
      <div className="flex items-center gap-4 px-4 h-[72px]">
        {/* 로고 + 사이드바 토글 */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg hover:bg-card text-textDim hover:text-text transition-colors"
          >
            {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
          </button>
          <button
            onClick={() => navigate('/')}
            className="font-display font-bold text-lg text-text hover:text-accent transition-colors tracking-tight"
          >
            STOCK<span className="text-accent">OS</span>
          </button>
        </div>

        {/* 검색창 */}
        <div className="flex-1 flex justify-center">
          <SearchBar mode="compact" />
        </div>

        {/* 우측 여백 */}
        <div className="w-32 shrink-0" />
      </div>
    </header>
  )
}
