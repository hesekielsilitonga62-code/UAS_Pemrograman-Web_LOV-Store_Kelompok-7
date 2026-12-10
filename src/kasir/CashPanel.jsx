import RpInput from '../ui/RpInput'
import { CASH_QUICK } from '../../lib/constants'
import { changeInfo } from '../../lib/payment'
import { rp } from '../../lib/format'

export default function CashPanel({ total, cash, onChange }) {
  const info = changeInfo(total, cash)
  const cls = info.kind === 'idle' ? 'change idle' : info.kind === 'short' ? 'change short' : 'change'
  return (
    <>
      <div>
        <label htmlFor="pcash">Uang pembeli</label>
        <RpInput id="pcash" value={cash} onChange={onChange} />
      </div>
      <div className="cashrow">
        <button type="button" className="qk" onClick={() => onChange(String(total))}>Uang pas</button>
        {CASH_QUICK.map((n) => (
          <button key={n} type="button" className="qk" onClick={() => onChange(String(n))}>{rp(n)}</button>
        ))}
      </div>
      <div id="chg" className={cls}>
        {info.kind === 'idle' ? info.label : (<><span>{info.label}</span><b>{rp(info.amount)}</b></>)}
      </div>
    </>
  )
}
