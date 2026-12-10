import { Delta } from '../ui/Delta'
import { rp } from '../../lib/format'

export default function ProfitCard({ data }) {
  return (
    <section className="card profit o2">
      <span className="lbl2">Profit {data.label}</span>
      <div className="big">{rp(data.profit)}</div>
      <Delta pct={data.deltas.profit} />
      <span className="lbl2">{data.rev ? `Margin ${Math.round((data.profit / data.rev) * 100)}% dari revenue` : 'Belum ada penjualan pada periode ini'}</span>
    </section>
  )
}
