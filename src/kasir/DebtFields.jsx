import RpInput from '../ui/RpInput'
import { todayISO } from '../../lib/format'

export default function DebtFields({ pay, setPay }) {
  return (
    <>
      <div>
        <label htmlFor="pcust">Nama yang berutang (wajib)</label>
        <input id="pcust" maxLength={40} autoComplete="off" value={pay.cust} onChange={(e) => setPay({ cust: e.target.value })} />
      </div>
      <div className="two" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label htmlFor="pdue">Bayar sebelum (wajib)</label>
          <input id="pdue" type="date" min={todayISO()} value={pay.due} onChange={(e) => setPay({ due: e.target.value })} />
        </div>
        <div>
          <label htmlFor="pdp">DP (opsional)</label>
          <RpInput id="pdp" value={pay.dp} onChange={(v) => setPay({ dp: v })} />
        </div>
      </div>
    </>
  )
}
