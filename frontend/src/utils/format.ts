export const fmt = {
  price(v?: number | null, prefix = '$'): string {
    if (v == null) return '—'
    return `${prefix}${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  },
  pct(v?: number | null): string {
    if (v == null) return '—'
    const sign = v >= 0 ? '+' : ''
    return `${sign}${v.toFixed(2)}%`
  },
  pctRaw(v?: number | null): string {
    // v 가 0~1 사이 소수 (0.045 = 4.5%)
    if (v == null) return '—'
    const pct = v * 100
    const sign = pct >= 0 ? '+' : ''
    return `${sign}${pct.toFixed(2)}%`
  },
  mcap(v?: number | null): string {
    if (v == null) return '—'
    if (v >= 1e12) return `$${(v / 1e12).toFixed(2)}T`
    if (v >= 1e9)  return `$${(v / 1e9).toFixed(2)}B`
    if (v >= 1e6)  return `$${(v / 1e6).toFixed(2)}M`
    return `$${v.toLocaleString()}`
  },
  volume(v?: number | null): string {
    if (v == null) return '—'
    if (v >= 1e9) return `${(v / 1e9).toFixed(2)}B`
    if (v >= 1e6) return `${(v / 1e6).toFixed(2)}M`
    if (v >= 1e3) return `${(v / 1e3).toFixed(1)}K`
    return v.toString()
  },
  multiple(v?: number | null): string {
    if (v == null) return '—'
    return `${v.toFixed(1)}x`
  },
  dday(dateStr?: string | null): string | null {
    if (!dateStr) return null
    const diff = Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000)
    if (diff < 0)  return '종료'
    if (diff === 0) return 'D-Day'
    return `D-${diff}`
  },
  timeAgo(ts?: number | null): string {
    if (!ts) return ''
    const diff = Math.floor((Date.now() - ts * 1000) / 60000)
    if (diff < 60)  return `${diff}분 전`
    if (diff < 1440) return `${Math.floor(diff / 60)}시간 전`
    return `${Math.floor(diff / 1440)}일 전`
  },
}

export function changeColor(v?: number | null): string {
  if (v == null || v === 0) return 'text-textDim'
  return v > 0 ? 'text-up' : 'text-down'
}

export function changeBadgeClass(v?: number | null): string {
  if (v == null || v === 0) return 'badge-neutral'
  return v > 0 ? 'badge-up' : 'badge-down'
}

export function changeArrow(v?: number | null): string {
  if (v == null || v === 0) return ''
  return v > 0 ? '▲' : '▼'
}
