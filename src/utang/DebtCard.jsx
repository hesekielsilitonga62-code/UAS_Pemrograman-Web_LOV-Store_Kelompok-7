import { useState } from 'react'
import RpInput from '../ui/RpInput'
import { useStore } from '../../context/StoreContext'
import { useToast } from '../../hooks/useToast'
import { DEBT_QUICK } from '../../lib/constants'
import { dayDiff, dueText, fmtDate, rp } from '../../lib/format'
import { linesSummary, owed } from '../../lib/stats'

export default function DebtCard({ t }) {
  const { payDebt } = useStore()
  const toast = useToast()
  const [amt, setAmt] = useState('')
  const left = owed(t)
  const v = Number(amt || 0)
  const d = dayDiff(t.due)

  const add = (n) => {
    if (v + n > left) toast('Dibatasi sampai sisa utang')
    setAmt(String(Math.min(left, v + n)))
  }

  const pay = async (value) => {
    if (!Number.isInteger(value) || value < 1) return toast('Isi jumlah bayar: angka bulat minimal 1')
    if (value > left) return toast(`Jumlah melebihi sisa utang (${rp(left)})`)
    if (await payDebt(t.id, value)) {
      toast(value === left ? `Lunas. Utang ${t.cust} selesai` : `Pembayaran ${rp(value)} dicatat, sisa ${rp(left - value)}`)
      setAmt('')
    }
  }

  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <b>{t.cust}</b> <span className="mut">{new Date(t.t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
          <br /><span className="mut">{linesSummary(t.lines)}</span>
          <br /><span className={'chip2 ' + (d < 0 ? 'late' : d <= 3 ? '' : 'ok')} style={{ marginTop: 8 }}>{dueText(t.due)}</span>{' '}
          <span className="mut">bayar sebelum {fmtDate(t.due)}</span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span className="mut">Sisa</span>
          <div className="big" style={{ color: 'var(--hot)' }}>{rp(left)}</div>
          <span className="mut">dari {rp(t.total)}, dibayar {rp(t.paid)}</span>
        </div>
      </div>
      <div className="payrow">
        <div style={{ flex: 1, minWidth: 0 }}>
          <label className="mut" htmlFor={`pamt${t.id}`} style={{ display: 'block', marginBottom: 8 }}>Jumlah bayar</label>
          <RpInput id={`pamt${t.id}`} className="pamt" value={amt} onChange={setAmt} />
          <div className={'mut after' + (v > left ? ' bad' : '')}>
            {v > left ? `Melebihi sisa utang (${rp(left)})` : `Sisa setelah dibayar: ${rp(left - v)}`}
          </div>
        </div>
      </div>
      <div className="cashrow">
        {DEBT_QUICK.map((n) => <button key={n} type="button" className="qk" onClick={() => add(n)}>+{rp(n)}</button>)}
        <button type="button" className="qk" onClick={() => setAmt('')}>Reset</button>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
        <button type="button" className="btn" onClick={() => pay(amt === '' ? NaN : v)}>Catat pembayaran</button>
        <button type="button" className="btn g" onClick={() => pay(left)}>Lunasi semua</button>
      </div>
    </div>
  )
}
