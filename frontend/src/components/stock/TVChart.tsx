import { useEffect, useRef } from 'react'
import {
  createChart, ColorType, CrosshairMode,
  CandlestickSeries, HistogramSeries, LineSeries,
  type IChartApi, type ISeriesApi,
} from 'lightweight-charts'
import type { ChartData } from '../../types'

interface Props {
  data:       ChartData | undefined
  isLoading:  boolean
  chartType:  'candle' | 'line'
  maList:     number[]
  compareData?: Record<string, { time: string; value: number }[]>
}

const COMPARE_COLORS = ['#f59e0b', '#a78bfa', '#34d399', '#fb7185']

export default function TVChart({ data, isLoading, chartType, maList, compareData }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef     = useRef<IChartApi | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // 차트 생성
    const chart = createChart(containerRef.current, {
      layout: {
        background:  { type: ColorType.Solid, color: '#141921' },
        textColor:   '#8892a4',
        fontSize:    11,
        fontFamily:  "'JetBrains Mono', monospace",
      },
      grid: {
        vertLines:   { color: '#1e2533', style: 1 },
        horzLines:   { color: '#1e2533', style: 1 },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: '#3b82f6', labelBackgroundColor: '#3b82f6' },
        horzLine: { color: '#3b82f6', labelBackgroundColor: '#3b82f6' },
      },
      rightPriceScale: { borderColor: '#1e2533' },
      timeScale:       { borderColor: '#1e2533', timeVisible: true, secondsVisible: false },
      handleScale:     { axisPressedMouseMove: { time: true, price: false } },
    })
    chartRef.current = chart

    // 리사이즈
    const obs = new ResizeObserver(() => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth })
      }
    })
    obs.observe(containerRef.current)

    return () => {
      obs.disconnect()
      chart.remove()
      chartRef.current = null
    }
  }, [])

  // 데이터 업데이트
  useEffect(() => {
    const chart = chartRef.current
    if (!chart || !data) return

    // 기존 시리즈 제거
    chart.timeScale().fitContent()

    // 비교 모드
    if (compareData && Object.keys(compareData).length > 0) {
      let colorIdx = 0
      for (const [sym, points] of Object.entries(compareData)) {
        if (!points.length) continue
        const line = chart.addSeries(LineSeries, {
          color:     COMPARE_COLORS[colorIdx % COMPARE_COLORS.length],
          lineWidth: 2,
          title:     sym,
        })
        // time 포맷 정규화
        const formatted = points.map(p => ({
          time:  p.time.split('T')[0] as any,
          value: p.value,
        }))
        line.setData(formatted)
        colorIdx++
      }
      chart.timeScale().fitContent()
      return
    }

    // 단일 종목 모드
    const candles = data.candles.map(c => ({
      time:  c.time.split('T')[0] as any,
      open:  c.open, high: c.high, low: c.low, close: c.close,
    }))
    const volumes = data.volumes.map(v => ({
      time:  v.time.split('T')[0] as any,
      value: v.value,
      color: v.color,
    }))

    if (chartType === 'candle') {
      const cs = chart.addSeries(CandlestickSeries, {
        upColor:          '#00d97e',
        downColor:        '#ff4d6a',
        borderUpColor:    '#00d97e',
        borderDownColor:  '#ff4d6a',
        wickUpColor:      '#00d97e',
        wickDownColor:    '#ff4d6a',
      })
      cs.setData(candles)
    } else {
      const ls = chart.addSeries(LineSeries, {
        color:     '#3b82f6',
        lineWidth: 2,
      })
      ls.setData(candles.map(c => ({ time: c.time, value: c.close })))
    }

    // 거래량
    const vs = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    })
    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    })
    vs.setData(volumes)

    // 이동평균선
    const MA_COLORS: Record<number, string> = { 20: '#f59e0b', 60: '#3b82f6', 120: '#a78bfa' }
    for (const ma of maList) {
      if (candles.length < ma) continue
      const closes = candles.map(c => c.close)
      const maData = candles.slice(ma - 1).map((c, i) => {
        const slice = closes.slice(i, i + ma)
        const avg   = slice.reduce((a, b) => a + b, 0) / ma
        return { time: c.time, value: parseFloat(avg.toFixed(4)) }
      })
      const maLine = chart.addSeries(LineSeries, {
        color:     MA_COLORS[ma] ?? '#8892a4',
        lineWidth: 1,
        title:     `MA${ma}`,
        crosshairMarkerVisible: false,
      })
      maLine.setData(maData)
    }

    chart.timeScale().fitContent()
  }, [data, chartType, maList, compareData])

  return (
    <div className="relative w-full" style={{ height: '420px' }}>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-card/80 rounded-xl z-10">
          <div className="flex gap-1">
            {[0, 1, 2].map(i => (
              <div key={i} className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        </div>
      )}
      <div ref={containerRef} className="w-full h-full rounded-xl overflow-hidden" />
    </div>
  )
}
