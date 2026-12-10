import { useEffect, useRef, useState } from 'react'
import { niceScale, smoothPath } from '../../lib/chart'
import { compact, rp } from '../../lib/format'

const H = 232, L = 48, R = 12, TP = 12, B = 28

export default function RevenueChart({ chart, updatedAt }) {
  const box = useRef(null)
  const [width, setWidth] = useState(640)
  const [hover, setHover] = useState(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setWidth(Math.max(280, el.clientWidth || 640))
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const P = chart.pts
  const n = P.length
  const iw = width - L - R
  const ih = H - TP - B
  const top = Math.max(0, ...P.map((p) => Math.max(p.r || 0, p.p || 0)))
  const sc = niceScale(top)
  const max = sc.step * sc.n
  const X = (i) => L + (n > 1 ? (i * iw) / (n - 1) : iw / 2)
  const Y = (v) => TP + ih - (v / max) * ih
  const lastI = P.reduce((a, p, i) => (p.r != null ? i : a), 0)
  const labelStep = n <= 8 ? 1 : n <= 24 ? 3 : 5
  const line = (k) => smoothPath(P.map((p, i) => (p[k] == null ? null : [X(i), Y(p[k])])))
  const area = top ? `${line('r')} L${X(lastI).toFixed(1)} ${Y(0).toFixed(1)} L${X(0).toFixed(1)} ${Y(0).toFixed(1)} Z` : ''

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const i = Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / (r.width || 1)) * (n - 1))))
    setHover(top && P[i].r != null ? i : null)
  }
  const hp = hover != null ? P[hover] : null

  return (
    <>
      <div className="lgd">
        <span><i className="dot" style={{ background: 'var(--d1)' }} />Revenue</span>
        <span><i className="dot" style={{ background: 'var(--sun)' }} />Profit</span>
      </div>
      <div id="lc" className="lc" ref={box} data-updated={updatedAt}>
        <svg width={width} height={H} viewBox={`0 0 ${width} ${H}`} role="img" aria-label="Grafik garis revenue dan profit">
          <defs>
            <linearGradient id="lg1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--d1)', stopOpacity: 0.3 }} />
              <stop offset="1" style={{ stopColor: 'var(--d1)', stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          {Array.from({ length: sc.n + 1 }, (_, i) => {
            const v = sc.step * i
            const y = Y(v)
            return (
              <g key={i}>
                <line x1={L} x2={width - R} y1={y} y2={y} style={{ stroke: 'var(--line)' }} />
                <text x={L - 8} y={y + 4} textAnchor="end">{v ? compact(v) : '0'}</text>
              </g>
            )
          })}
          {P.map((p, i) => (i % labelStep === 0 ? <text key={i} x={X(i)} y={H - 8} textAnchor="middle">{p.l}</text> : null))}
          {top ? (
            <>
              <path d={area} fill="url(#lg1)" />
              <path d={line('r')} fill="none" style={{ stroke: 'var(--d1)' }} strokeWidth="3" strokeLinecap="round" />
              <path d={line('p')} fill="none" style={{ stroke: 'var(--sun)' }} strokeWidth="3" strokeLinecap="round" />
              <circle cx={X(lastI)} cy={Y(P[lastI].r)} r="5" style={{ fill: 'var(--d1)', stroke: 'var(--card)' }} strokeWidth="2" />
              <circle cx={X(lastI)} cy={Y(P[lastI].p)} r="5" style={{ fill: 'var(--sun)', stroke: 'var(--card)' }} strokeWidth="2" />
            </>
          ) : (
            <text x={width / 2} y={H / 2} textAnchor="middle">Belum ada penjualan pada periode ini</text>
          )}
          {hp && (
            <g className="hv">
              <line x1={X(hover)} x2={X(hover)} y1={TP} y2={TP + ih} style={{ stroke: 'var(--mut)' }} strokeDasharray="4 4" />
              <circle cx={X(hover)} cy={Y(hp.r)} r="5" style={{ fill: 'var(--d1)', stroke: 'var(--card)' }} strokeWidth="2" />
              <circle cx={X(hover)} cy={Y(hp.p)} r="5" style={{ fill: 'var(--sun)', stroke: 'var(--card)' }} strokeWidth="2" />
            </g>
          )}
          <rect className="ov" x={L} y={TP} width={iw} height={ih} fill="transparent" onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)} />
        </svg>
        {hp && (
          <div className="tip" style={{ left: Math.min(Math.max(X(hover), 72), width - 72) }}>
            <b>{hp.l}</b><br />Revenue {rp(hp.r)}<br />Profit {rp(hp.p)}
          </div>
        )}
      </div>
    </>
  )
}
