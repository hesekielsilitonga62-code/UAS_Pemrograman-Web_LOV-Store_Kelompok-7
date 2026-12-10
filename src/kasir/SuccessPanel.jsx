import Icon from '../ui/Icon'
import { useCart } from '../../context/CartContext'
import { fmtDate, rp } from '../../lib/format'

export default function SuccessPanel() {
  const { last: l, newTransaction } = useCart()
  return (
    <div className="done">
      <span className="okc"><Icon name="check" size={24} /></span>
      <h3 style={{ margin: 0 }}>Transaksi berhasil</h3>
      {l.debt && <p>Utang <b>{l.cust}</b> tersimpan. Sisa {rp(l.total - l.paid)}, bayar sebelum {fmtDate(l.due)}.</p>}
      <div className="row" style={{ padding: 0 }}><span className="mut">Total</span><b>{rp(l.total)}</b></div>
      {l.cash != null ? (
        <>
          <div className="row" style={{ padding: 0 }}><span className="mut">Uang pembeli</span><b>{rp(l.cash)}</b></div>
          <div className="change"><span>Kembalian</span><b>{rp(l.change)}</b></div>
        </>
      ) : (
        <div className="row" style={{ padding: 0 }}><span className="mut">Metode</span><b>{l.method}</b></div>
      )}
      <button type="button" className="btn pk" onClick={newTransaction}>Transaksi baru</button>
    </div>
  )
}
