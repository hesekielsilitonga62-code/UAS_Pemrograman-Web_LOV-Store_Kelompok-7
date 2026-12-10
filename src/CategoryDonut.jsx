import { compact } from '../../lib/format'

const R = 56
const CIRC = 2 * Math.PI * R

export default function CategoryDonut({ data }) {
  const { categories, catTotal, label } = data
  let acc = 0
  return (
    <section className="card o5">
      <h3>Per kategori<small>Revenue {label}</small></h3>
      <div className="dn">
        <svg viewBox="0 0 140 140" role="img" aria-label="Revenue per kategori">
          {catTotal ? (
            categories.map((c, i) => {
              const len = (c.value / catTotal) * CIRC
              const off = -acc
              acc += len
              return (
                <circle key={c.name} cx="70" cy="70" r={R} fill="none" strokeWidth="16" style={{ stroke: `var(--d${(i % 7) + 1})` }}
                  strokeDasharray={`${len.toFixed(2)} ${(CIRC - len).toFixed(2)}`} strokeDashoffset={off.toFixed(2)} transform="rotate(-90 70 70)">
                  <title>{c.name}: Rp{c.value.toLocaleString('id-ID')}</title>
                </circle>
              )
            })
          ) : (
            <circle cx="70" cy="70" r={R} fill="none" strokeWidth="16" style={{ stroke: 'var(--card2)' }} />
          )}
        </svg>
        <div className="ctr">
          <b>{catTotal ? compact(catTotal) : 'Rp0'}</b>
          <span>revenue</span>
        </div>
      </div>
      <div className="lg">
        {categories.length ? (
          categories.map((c, i) => (
            <div key={c.name}>
              <span><i className="dot" style={{ background: `var(--d${(i % 7) + 1})` }} />{c.name}</span>
              <b>{c.pct}%</b>
            </div>
          ))
        ) : (
          <p className="empty">Belum ada penjualan pada periode ini.</p>
        )}
      </div>
    </section>
  )
}
