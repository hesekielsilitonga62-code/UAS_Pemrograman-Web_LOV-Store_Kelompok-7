import { MiniDelta } from '../ui/Delta'
import { rp } from '../../lib/format'

function Mini({ label, value, pct }) {
  return (
    <div className="card mini">
      <div className="top2">
        <span className="lbl2">{label}</span>
        <MiniDelta pct={pct} />
      </div>
      <b>{value}</b>
    </div>
  )
}

export default function MiniStats({ data }) {
  return (
    <div className="mrow o3">
      <Mini label="Transaksi" value={data.count} pct={data.deltas.count} />
      <Mini label="Rata-rata belanja" value={rp(data.avg)} pct={data.deltas.avg} />
      <Mini label="Sesi photobooth" value={data.sessions} pct={data.deltas.sessions} />
    </div>
  )
}
