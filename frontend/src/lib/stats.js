import { DAY, startOfDay, pad2, dayDiff } from './format'

export const isLive = (t) => !t.void
export const owed = (t) => t.total - t.paid
export const statusOf = (t) => (t.void ? 'batal' : owed(t) > 0 ? 'utang' : 'lunas')
export const activeItems = (items) => items.filter((i) => !i.off)
export const unpaid = (tx) => tx.filter(isLive).filter((t) => owed(t) > 0)
export const byDueDate = (a, b) => (a.due || '').localeCompare(b.due || '')

export function periodStart(range, now = Date.now()) {
  const d0 = startOfDay(now)
  return range === 'all' ? 0 : range === '1' ? d0 : d0 - 6 * DAY
}

export const sumTotal = (arr) => arr.reduce((a, t) => a + t.total, 0)
export const sumProfit = (arr) => arr.reduce((a, t) => a + t.profit, 0)
export const countSessions = (lines) => lines.filter((l) => l.svc).length
export const pctChange = (cur, prev) => (prev > 0 ? Math.round(((cur - prev) / prev) * 100) : null)
export const linesSummary = (lines) => lines.map((l) => `${l.qty} x ${l.name.split(' (')[0]}`).join(', ')

const sumPoint = (list) => ({ r: sumTotal(list), p: sumProfit(list) })

export function chartPoints(tx, range, now = Date.now()) {
  const live = tx.filter(isLive)
  const d0 = startOfDay(now)
  if (range === '1') {
    const nowHour = new Date(now).getHours()
    return {
      sub: 'Per jam, hari ini',
      pts: Array.from({ length: 24 }, (_, i) => {
        const label = pad2(i) + '.00'
        if (i > nowHour) return { l: label, r: null, p: null }
        const s = d0 + i * 36e5
        return { l: label, ...sumPoint(live.filter((t) => t.t >= s && t.t < s + 36e5)) }
      }),
    }
  }
  const N = range === 'all' ? 30 : 7
  return {
    sub: N === 7 ? 'Per hari, 7 hari terakhir' : 'Per hari, 30 hari terakhir',
    pts: Array.from({ length: N }, (_, i) => {
      const s = d0 - (N - 1 - i) * DAY
      const label = new Date(s).toLocaleDateString('id-ID', N === 7 ? { weekday: 'short' } : { day: 'numeric', month: 'short' })
      return { l: label, ...sumPoint(live.filter((t) => t.t >= s && t.t < s + DAY)) }
    }),
  }
}

export function buildDashboard({ items, tx, range, now = Date.now() }) {
  const live = tx.filter(isLive)
  const from = periodStart(range, now)
  const days = range === 'all' ? 0 : range === '1' ? 1 : 7
  const T = live.filter((t) => t.t >= from)
  const lines = T.flatMap((t) => t.lines)
  const prevFrom = range === 'all' ? null : from - days * DAY
  const P = prevFrom === null ? [] : live.filter((t) => t.t >= prevFrom && t.t < from)
  const prevLines = P.flatMap((t) => t.lines)

  const rev = sumTotal(T)
  const profit = sumProfit(T)
  const count = T.length
  const avg = count ? rev / count : 0
  const sessions = countSessions(lines)
  const prev = {
    rev: sumTotal(P),
    profit: sumProfit(P),
    count: P.length,
    avg: P.length ? sumTotal(P) / P.length : 0,
    sessions: countSessions(prevLines),
  }

  const active = activeItems(items)
  const sold = {}
  lines.forEach((l) => (sold[l.name] = (sold[l.name] || 0) + l.qty))
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5)

  const byCat = {}
  const catOf = Object.fromEntries(items.map((i) => [i.id, i.cat]))
  lines.forEach((l) => {
    const c = catOf[l.id] || 'Lainnya'
    byCat[c] = (byCat[c] || 0) + l.price * l.qty
  })
  const catTotal = Object.values(byCat).reduce((a, b) => a + b, 0)
  const categories = Object.entries(byCat)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value, pct: Math.round((value / catTotal) * 100) }))

  const low = active.filter((i) => !i.svc && i.stock <= 5).sort((a, b) => a.stock - b.stock)
  const debts = unpaid(tx).sort(byDueDate)

  return {
    rev, profit, count, avg, sessions, prev,
    deltas: {
      rev: pctChange(rev, prev.rev),
      profit: pctChange(profit, prev.profit),
      count: pctChange(count, prev.count),
      avg: pctChange(avg, prev.avg),
      sessions: pctChange(sessions, prev.sessions),
    },
    top, categories, catTotal, low, debts,
    debtTotal: debts.reduce((a, t) => a + owed(t), 0),
    stockCost: active.filter((i) => !i.svc).reduce((a, i) => a + i.stock * i.cost, 0),
    recent: live.slice(-5).reverse(),
    label: { 1: 'hari ini', 7: '7 hari terakhir', all: 'sejak awal' }[range],
    chart: chartPoints(tx, range, now),
  }
}

export function debtSummary(tx) {
  const list = unpaid(tx)
  const late = list.filter((t) => dayDiff(t.due) < 0)
  return {
    list,
    total: list.reduce((a, t) => a + owed(t), 0),
    lateCount: late.length,
    lateTotal: late.reduce((a, t) => a + owed(t), 0),
    soonCount: list.filter((t) => {
      const d = dayDiff(t.due)
      return d >= 0 && d <= 7
    }).length,
  }
}
