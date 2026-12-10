import Seg from '../ui/Seg'
import { Delta } from '../ui/Delta'
import { PERIODS } from '../../lib/constants'
import { rp } from '../../lib/format'

export default function Hero({ data, range, onRange }) {
  return (
    <section className="card hero o1">
      <div className="top">
        <div>
          <span className="lbl2">Revenue {data.label}</span>
          <div className="big xl">{rp(data.rev)}</div>
        </div>
        <Seg options={PERIODS} value={range} onChange={onRange} label="Periode" />
      </div>
      <Delta pct={data.deltas.rev} />
    </section>
  )
}
