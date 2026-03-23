import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Star, StarOff, ExternalLink, AlertCircle, RefreshCw } from 'lucide-react'
import { motion } from 'framer-motion'
import { useQuote, useFundamentals, useChart, useCompareChart, useNews } from '../hooks/index'
import { useWatchlistStore } from '../stores/index'
import { fmt, changeColor, changeArrow } from '../utils/format'
import TVChart from '../components/stock/TVChart'
import type { ChartPeriod, NewsItem } from '../types/index'

const PERIODS: ChartPeriod[] = ['1D', '5D', '1M', '6M', '1Y', '5Y']
const MA_OPTIONS = [20, 60, 120]

function MetricRow({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="metric-row">
      <span className="metric-label">{label}</span>
      <div className="text-right">
        <span className="metric-value">{value}</span>
        {sub && <div className="text-[10px] text-textDim">{sub}</div>}
      </div>
    </div>
  )
}

function ScoreBar({ label, score, color }: { label: string; score: number; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-textDim w-24 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-subtle/50 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
      <span className="text-[11px] font-mono text-textDim w-8 text-right">{score}</span>
    </div>
  )
}

function NewsCard({ item }: { item: NewsItem }) {
  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className="flex gap-3 p-3 rounded-xl hover:bg-subtle/30 transition-colors group"
    >
      {item.thumbnail && (
        <img src={item.thumbnail} alt="" className="w-14 h-14 rounded-lg object-cover shrink-0 opacity-80" />
      )}
      <div className="flex flex-col gap-1 min-w-0">
        <p className="text-sm text-text group-hover:text-accent transition-colors line-clamp-2 leading-snug">
          {item.title}
        </p>
        <div className="flex items-center gap-2 text-[10px] text-textDim">
          <span>{item.publisher}</span>
          <span>·</span>
          <span>{fmt.timeAgo(item.time)}</span>
          <ExternalLink size={10} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>
    </a>
  )
}

function computeScores(fund: ReturnType<typeof useFundamentals>['data'], quote: ReturnType<typeof useQuote>['data']) {
  if (!fund || !quote) return null
  const growth   = Math.min(100, Math.max(0, (fund.revenueGrowth ?? 0) * 100 + 50))
  const profit   = Math.min(100, Math.max(0, (fund.profitMargins ?? 0) * 100 * 2 + 30))
  const rawVal   = fund.trailingPE ? Math.max(0, 100 - fund.trailingPE * 1.5) : 50
  const value    = Math.min(100, Math.max(0, rawVal))
  const momentum = Math.min(100, Math.max(0, (quote.changePct ?? 0) * 5 + 50))
  return {
    growth:   Math.round(growth),
    profit:   Math.round(profit),
    value:    Math.round(value),
    momentum: Math.round(momentum),
  }
}

export default function StockPage() {
  const { ticker = '' } = useParams()
  const navigate        = useNavigate()
  const t               = ticker.toUpperCase()

  const [period,       setPeriod]       = useState<ChartPeriod>('6M')
  const [chartType,    setChartType]    = useState<'candle' | 'line'>('candle')
  const [maList,       setMaList]       = useState<number[]>([20, 60])
  const [compareMode,  setCompareMode]  = useState(false)
  const [compareInput, setCompareInput] = useState('')
  const [compareList,  setCompareList]  = useState<string[]>([])
  const [activeTab,    setActiveTab]    = useState('overview')

  const { data: quote, isLoading: qLoad, error: qErr, refetch } = useQuote(t)
  const { data: fund,  isLoading: fLoad }  = useFundamentals(t)
  const { data: chart, isLoading: cLoad }  = useChart(t, period)
  const { data: news }                      = useNews(t)
  const { data: cmpData }                   = useCompareChart(
    compareMode ? [t, ...compareList] : [],
    period
  )

  const { add, remove, has } = useWatchlistStore()
  const inWatchlist = has(t)
  const scores      = computeScores(fund, quote)

  if (qErr) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <AlertCircle size={40} className="text-down opacity-60" />
        <p className="text-textDim">"{t}" 데이터를 불러올 수 없습니다</p>
        <div className="flex gap-3">
          <button onClick={() => refetch()} className="btn-ghost flex items-center gap-2">
            <RefreshCw size={14} /> 다시 시도
          </button>
          <button onClick={() => navigate('/')} className="btn-primary">홈으로</button>
        </div>
      </div>
    )
  }

  const changePct = quote?.changePct ?? 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-[1400px] mx-auto px-4 pb-12"
    >
      {/* ── 헤더 ── */}
      <div className="py-5 border-b border-border/50">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            {qLoad ? (
              <div className="space-y-2">
                <div className="skeleton h-5 w-48" />
                <div className="skeleton h-10 w-32" />
              </div>
            ) : quote && (
              <>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-xs text-textDim">{quote.sector}</span>
                  {quote.sector && quote.industry && <span className="text-textDim">›</span>}
                  <span className="text-xs text-textDim">{quote.industry}</span>
                  <span className="badge badge-neutral ml-1">{quote.exchange}</span>
                </div>
                <div className="flex items-baseline gap-3 flex-wrap">
                  <h1 className="font-display font-bold text-2xl text-text">{quote.name}</h1>
                  <span className="font-mono font-bold text-accent">{t}</span>
                </div>
                <div className="flex items-baseline gap-3 mt-2 flex-wrap">
                  <span className="font-mono font-bold text-4xl text-text">
                    {fmt.price(quote.price)}
                  </span>
                  <span className={`font-mono text-lg font-semibold ${changeColor(changePct)}`}>
                    {changeArrow(changePct)} {Math.abs(quote.change ?? 0).toFixed(2)} ({fmt.pct(changePct)})
                  </span>
                  {quote.marketState === 'PRE' && quote.preMarketPrice && (
                    <span className="badge badge-accent">
                      프리마켓 {fmt.price(quote.preMarketPrice)}&nbsp;
                      <span className={changeColor(quote.preMarketChangePct)}>
                        {fmt.pct(quote.preMarketChangePct)}
                      </span>
                    </span>
                  )}
                  {quote.marketState === 'POST' && quote.postMarketPrice && (
                    <span className="badge badge-accent">
                      애프터 {fmt.price(quote.postMarketPrice)}&nbsp;
                      <span className={changeColor(quote.postMarketChangePct)}>
                        {fmt.pct(quote.postMarketChangePct)}
                      </span>
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                    quote.marketState === 'REGULAR' ? 'bg-up animate-pulse' :
                    quote.marketState === 'PRE' || quote.marketState === 'POST' ? 'bg-gold animate-pulse' :
                    'bg-textDim'
                  }`} />
                  <span className="text-[11px] text-textDim">
                    {quote.marketState === 'REGULAR' ? '정규장 운영 중' :
                     quote.marketState === 'PRE'     ? '프리마켓' :
                     quote.marketState === 'POST'    ? '애프터마켓' : '장 마감'}
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {fund?.earningsDate && (
              <span className="badge badge-gold">
                📅 실적발표 {fund.earningsDate}
                {fund.earningsDday != null && fund.earningsDday >= 0
                  ? ` (${fmt.dday(fund.earningsDate)})` : ''}
              </span>
            )}
            <button
              onClick={() => inWatchlist ? remove(t) : add(t)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                inWatchlist
                  ? 'bg-gold/10 border-gold/30 text-gold hover:bg-gold/20'
                  : 'bg-card border-border text-textDim hover:text-text hover:border-accent'
              }`}
            >
              {inWatchlist ? <StarOff size={14} /> : <Star size={14} />}
              {inWatchlist ? '관심 해제' : '관심종목 추가'}
            </button>
          </div>
        </div>
      </div>

      {/* ── 메인 2열 레이아웃 ── */}
      <div className="grid gap-5 mt-5" style={{ gridTemplateColumns: '1fr 280px' }}>

        {/* 좌: 차트 + 탭 */}
        <div className="space-y-4" style={{ minWidth: 0 }}>

          {/* 차트 컨트롤 */}
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              {/* 기간 */}
              <div className="flex bg-bg rounded-lg p-0.5 gap-0.5">
                {PERIODS.map(p => (
                  <button
                    key={p}
                    onClick={() => setPeriod(p)}
                    className={`px-3 py-1.5 text-xs font-mono font-semibold rounded-md transition-all ${
                      period === p ? 'bg-accent text-white shadow' : 'text-textDim hover:text-text'
                    }`}
                  >{p}</button>
                ))}
              </div>

              {/* 차트 타입 */}
              <div className="flex bg-bg rounded-lg p-0.5 gap-0.5">
                {(['candle', 'line'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => setChartType(type)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                      chartType === type ? 'bg-card text-text shadow' : 'text-textDim hover:text-text'
                    }`}
                  >{type === 'candle' ? '캔들' : '라인'}</button>
                ))}
              </div>

              {/* MA */}
              <div className="flex items-center gap-1">
                {MA_OPTIONS.map(ma => (
                  <button
                    key={ma}
                    onClick={() => setMaList(prev =>
                      prev.includes(ma) ? prev.filter(m => m !== ma) : [...prev, ma]
                    )}
                    className={`px-2.5 py-1.5 text-[11px] font-mono rounded-md border transition-all ${
                      maList.includes(ma)
                        ? ma === 20  ? 'bg-gold/10 border-gold/30 text-gold'
                        : ma === 60  ? 'bg-accent/10 border-accent/30 text-accent'
                        : 'bg-purple-500/10 border-purple-500/30 text-purple-400'
                        : 'border-border text-textDim hover:border-subtle'
                    }`}
                  >MA{ma}</button>
                ))}
              </div>

              <button
                onClick={() => setCompareMode(v => !v)}
                className={`ml-auto px-3 py-1.5 text-xs rounded-lg border transition-all ${
                  compareMode ? 'bg-accent/10 border-accent/30 text-accent' : 'border-border text-textDim hover:text-text'
                }`}
              >비교 차트</button>
            </div>

            {/* 비교 입력 */}
            {compareMode && (
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                {compareList.map(sym => (
                  <span key={sym} className="badge badge-accent">
                    {sym}
                    <button
                      onClick={() => setCompareList(l => l.filter(s => s !== sym))}
                      className="ml-1 hover:text-down"
                    >×</button>
                  </span>
                ))}
                <input
                  value={compareInput}
                  onChange={e => setCompareInput(e.target.value.toUpperCase())}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && compareInput.trim() && compareList.length < 3) {
                      setCompareList(l => [...new Set([...l, compareInput.trim()])])
                      setCompareInput('')
                    }
                  }}
                  placeholder="티커 입력 후 Enter (최대 3개)"
                  className="flex-1 bg-bg border border-border rounded-lg px-3 py-1.5 text-xs text-text placeholder-textDim outline-none focus:border-accent font-mono"
                />
              </div>
            )}

            <TVChart
              data={chart}
              isLoading={cLoad}
              chartType={chartType}
              maList={maList}
              compareData={compareMode ? cmpData : undefined}
            />
          </div>

          {/* 탭 컨텐츠 */}
          <div className="card overflow-hidden">
            <div className="flex border-b border-border overflow-x-auto">
              {[
                { id: 'overview',      label: '📊 개요' },
                { id: 'fundamentals',  label: '📋 재무' },
                { id: 'news',          label: '📰 뉴스' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`tab-item ${activeTab === tab.id ? 'active' : ''}`}
                >{tab.label}</button>
              ))}
            </div>

            <div className="p-4">
              {/* 개요 탭 */}
              {activeTab === 'overview' && (
                <div className="space-y-6 animate-fade-in">
                  {scores && (
                    <div>
                      <div className="section-label">종목 스코어</div>
                      <div className="space-y-3">
                        <ScoreBar label="성장성"      score={scores.growth}   color="#00d97e" />
                        <ScoreBar label="수익성"      score={scores.profit}   color="#3b82f6" />
                        <ScoreBar label="밸류에이션"  score={scores.value}    color="#f59e0b" />
                        <ScoreBar label="모멘텀"      score={scores.momentum} color="#a78bfa" />
                      </div>
                      <p className="text-[10px] text-textDim mt-2">* Yahoo Finance 데이터 기반 추정치</p>
                    </div>
                  )}

                  {/* 핵심 포인트 */}
                  {fund && quote && (
                    <div>
                      <div className="section-label">💡 핵심 포인트</div>
                      <div className="space-y-2">
                        {([
                          fund.earningsDate && (fund.earningsDday ?? -1) >= 0
                            ? `실적 발표 ${fmt.dday(fund.earningsDate)} — 투자 결정 전 확인 필요`
                            : null,
                          fund.trailingPE != null
                            ? `PER ${fund.trailingPE.toFixed(1)}x — ${fund.trailingPE > 30 ? '고평가 구간, 성장 기대가 반영됨' : fund.trailingPE > 15 ? '적정 밸류에이션' : '저평가 구간'}`
                            : null,
                          fund.revenueGrowth != null
                            ? `매출 성장률 ${(fund.revenueGrowth * 100).toFixed(1)}% YoY — ${fund.revenueGrowth > 0.2 ? '고성장 중' : fund.revenueGrowth > 0 ? '성장세 유지' : '매출 역성장 주의'}`
                            : null,
                          quote.week52High != null && quote.price != null
                            ? `52주 고가 대비 ${((quote.price - quote.week52High) / quote.week52High * 100).toFixed(1)}% — ${quote.price >= quote.week52High * 0.95 ? '고가 근접, 저항 주의' : quote.price <= quote.week52High * 0.7 ? '고가 대비 큰 하락' : '중간 구간'}`
                            : null,
                          fund.upside != null
                            ? `애널리스트 컨센서스 목표가 ${fmt.price(fund.targetMean)} (현재가 대비 ${fund.upside > 0 ? '+' : ''}${fund.upside.toFixed(1)}%)`
                            : null,
                        ] as (string | null)[]).filter((pt): pt is string => pt !== null).map((pt, i) => (
                          <div key={i} className="flex items-start gap-2 p-3 bg-bg rounded-lg border border-border/50">
                            <span className="text-accent mt-0.5 shrink-0 font-mono text-sm">→</span>
                            <span className="text-sm text-text leading-relaxed">{pt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {fund?.longBusinessSummary && (
                    <div>
                      <div className="section-label">기업 소개</div>
                      <p className="text-sm text-textDim leading-relaxed line-clamp-5">
                        {fund.longBusinessSummary}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* 재무 탭 */}
              {activeTab === 'fundamentals' && fund && (
                <div className="grid grid-cols-2 gap-6 animate-fade-in">
                  <div>
                    <div className="section-label">수익성</div>
                    <MetricRow label="매출 성장률 YoY" value={fmt.pctRaw(fund.revenueGrowth)} />
                    <MetricRow label="영업이익률"       value={fmt.pctRaw(fund.operatingMargins)} />
                    <MetricRow label="순이익률"         value={fmt.pctRaw(fund.profitMargins)} />
                    <MetricRow label="ROE"              value={fmt.pctRaw(fund.roe)} />
                    <MetricRow label="ROA"              value={fmt.pctRaw(fund.roa)} />
                    <MetricRow label="잉여현금흐름"     value={fmt.mcap(fund.freeCashflow)} />
                  </div>
                  <div>
                    <div className="section-label">재무 건전성</div>
                    <MetricRow label="총 현금"    value={fmt.mcap(fund.totalCash)} />
                    <MetricRow label="총 부채"    value={fmt.mcap(fund.totalDebt)} />
                    <MetricRow label="부채/자본"  value={fund.debtToEquity != null ? `${fund.debtToEquity.toFixed(1)}%` : '—'} />
                    <MetricRow label="유동비율"   value={fmt.multiple(fund.currentRatio)} />
                    <MetricRow label="EV/Revenue" value={fmt.multiple(fund.evToRevenue)} />
                    <MetricRow label="EV/EBITDA"  value={fmt.multiple(fund.evToEbitda)} />
                  </div>
                </div>
              )}

              {/* 뉴스 탭 */}
              {activeTab === 'news' && (
                <div className="animate-fade-in">
                  {!news || news.length === 0
                    ? <p className="text-textDim text-sm text-center py-8">뉴스 데이터 없음</p>
                    : news.map((item, i) => <NewsCard key={i} item={item} />)
                  }
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 우: 지표 사이드 패널 */}
        <div className="space-y-4">
          <div className="card p-4">
            <div className="section-label">시장 현황</div>
            {qLoad ? (
              <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-8" />)}</div>
            ) : quote && (
              <>
                <MetricRow label="시가총액"    value={fmt.mcap(quote.marketCap)} />
                <MetricRow label="거래량"      value={fmt.volume(quote.volume)} />
                <MetricRow label="평균 거래량" value={fmt.volume(quote.avgVolume)} />
                <MetricRow label="당일 고가"   value={fmt.price(quote.dayHigh)} />
                <MetricRow label="당일 저가"   value={fmt.price(quote.dayLow)} />
                <MetricRow label="52주 최고"   value={fmt.price(quote.week52High)} />
                <MetricRow label="52주 최저"   value={fmt.price(quote.week52Low)} />
                <MetricRow label="베타"        value={quote.beta?.toFixed(2) ?? '—'} />
              </>
            )}
          </div>

          <div className="card p-4">
            <div className="section-label">밸류에이션</div>
            {fLoad ? (
              <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-8" />)}</div>
            ) : fund && (
              <>
                <MetricRow label="PER (TTM)"     value={fmt.multiple(fund.trailingPE)} />
                <MetricRow label="PER (Forward)" value={fmt.multiple(fund.forwardPE)} />
                <MetricRow label="PSR"           value={fmt.multiple(fund.psr)} />
                <MetricRow label="PBR"           value={fmt.multiple(fund.pbr)} />
                <MetricRow label="EPS (TTM)"     value={fmt.price(fund.trailingEps)} />
                <MetricRow label="EPS (Fwd)"     value={fmt.price(fund.forwardEps)} />
              </>
            )}
          </div>

          <div className="card p-4">
            <div className="section-label">배당</div>
            {fLoad ? <div className="skeleton h-8" /> : fund && (
              fund.dividendYield
                ? <>
                    <MetricRow label="배당수익률" value={fmt.pctRaw(fund.dividendYield)} />
                    <MetricRow label="주당 배당금" value={fmt.price(fund.dividendRate)} />
                    <MetricRow label="배당락일"   value={fund.exDividendDate ?? '—'} />
                    <MetricRow label="배당성향"   value={fmt.pctRaw(fund.payoutRatio)} />
                  </>
                : <p className="text-sm text-textDim py-2">무배당 종목</p>
            )}
          </div>

          <div className="card p-4">
            <div className="section-label">애널리스트</div>
            {fLoad ? (
              <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-8" />)}</div>
            ) : fund && (
              <>
                <MetricRow
                  label="평균 목표가"
                  value={fmt.price(fund.targetMean)}
                  sub={fund.upside != null ? `현재가 대비 ${fund.upside > 0 ? '+' : ''}${fund.upside.toFixed(1)}%` : undefined}
                />
                <MetricRow label="최고 목표가" value={fmt.price(fund.targetHigh)} />
                <MetricRow label="최저 목표가" value={fmt.price(fund.targetLow)} />
                <MetricRow label="추천 의견"   value={fund.recommendation || '—'} />
                <MetricRow label="분석가 수"   value={fund.numAnalysts?.toString() ?? '—'} />
                {fund.earningsDate && (
                  <div className="mt-3 p-3 rounded-lg bg-gold/5 border border-gold/20">
                    <div className="text-[10px] text-gold font-semibold uppercase tracking-wide mb-1">실적 발표일</div>
                    <div className="font-mono text-sm font-bold text-text">{fund.earningsDate}</div>
                    {fund.earningsDday != null && fund.earningsDday >= 0 && (
                      <div className="text-xs text-gold mt-0.5">{fmt.dday(fund.earningsDate)}</div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
