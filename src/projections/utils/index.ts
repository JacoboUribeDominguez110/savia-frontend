export const fmtShort = (v: number): string => {
  if (v >= 1_000_000) {
    const m = v / 1_000_000
    return `$${Number.isInteger(m) ? m : m.toFixed(1)}M`
  }
  if (v >= 1_000) return `$${Math.round(v / 1_000)}K`
  return `$${Math.round(v)}`
}

export const monthsLabel = (n: number): string =>
  n <= 0 ? '—' : `${n} mes${n !== 1 ? 'es' : ''}`

export const getMonthLabel = (offset: number): string => {
  const d = new Date()
  d.setMonth(d.getMonth() + offset)
  return d.toLocaleDateString('es-CO', { month: 'short', year: '2-digit' })
}

export const catStatus = (pct: number): 'ok' | 'warn' | 'critical' =>
  pct > 35 ? 'critical' : pct > 20 ? 'warn' : 'ok'
