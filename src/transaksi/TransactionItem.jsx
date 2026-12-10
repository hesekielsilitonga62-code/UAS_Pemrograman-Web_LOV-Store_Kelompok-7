import { useState } from 'react'
import DateLabel from '../ui/DateLabel'
import { useStore } from '../../context/StoreContext'
import { useToast } from '../../hooks/useToast'
import { fmtDate, rp } from '../../lib/format'
import { linesSummary, owed, statusOf } from '../../lib/stats'

const LABEL = { lunas: 'Lunas', utang: 'Utang', batal: 'Batal' }
const CHIP = { lunas: 'ok', utang: 'late', batal: '' }

export default function TransactionItem({ t }) {
  const { voidTx } = useStore()
  const toast = useToast()
  const [confirm, setConfirm] = useState(false)
  const st = statusOf(t)

  const doVoid = async () => {
    if (!confirm) return setConfirm(true)
    if (await voidTx(t.id)) toast('Transaksi dibatalkan, stok dikembalikan')
    setConfirm(false)
  }

  return (
    <details className={'card tx' + (t.void ? ' void' : '')}>
      <summary>
        <span>
          <DateLabel ms={t.t} /> <span className={'chip2 ' + CHIP[st]}>{LABEL[st]}</span> <span className="mut">{t.method}</span>
          <br /><span className="mut">{linesSummary(t.lines)}</span>
        </span>
        <span style={{ textAlign: 'right' }}>
          <b>{rp(t.total)}</b><br /><span className="ok mut">profit {rp(t.profit)}</span>
        </span>
      </summary>
      <div className="wrap">
        <table>
          <tbody>
            <tr><th>Barang</th><th>Jumlah</th><th>Harga</th><th>Subtotal</th><th>Profit</th></tr>
            {t.lines.map((l, i) => (
              <tr key={i}>
                <td>{l.name}</td><td>{l.qty}</td><td>{rp(l.price)}</td><td>{rp(l.price * l.qty)}</td><td>{rp((l.price - l.cost) * l.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {(t.void || owed(t) > 0) && (
        <p className="mut" style={{ marginTop: 16 }}>
          {t.void ? 'Transaksi dibatalkan, stok sudah dikembalikan.' : (<><b>{t.cust}</b> · Dibayar {rp(t.paid)} · Sisa <b className="bad">{rp(owed(t))}</b> · bayar sebelum {fmtDate(t.due)}</>)}
        </p>
      )}
      {!t.void && (
        <button type="button" className={'btn g sm' + (confirm ? ' pk' : '')} style={{ marginTop: 16 }} onClick={doVoid}>
          {confirm ? 'Yakin batalkan? Stok dikembalikan' : 'Batalkan transaksi'}
        </button>
      )}
    </details>
  )
}
