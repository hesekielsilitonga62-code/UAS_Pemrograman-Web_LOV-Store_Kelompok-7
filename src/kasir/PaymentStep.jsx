import Icon from '../ui/Icon'
import Seg from '../ui/Seg'
import CashPanel from './CashPanel'
import QrisPanel from './QrisPanel'
import DebtFields from './DebtFields'
import { useCart } from '../../context/CartContext'
import { rp } from '../../lib/format'

const METHODS = [{ key: 'Cash', label: 'Cash' }, { key: 'QRIS', label: 'QRIS' }]
const STATUS = [{ key: '0', label: 'Lunas' }, { key: '1', label: 'Utang' }]

export default function PaymentStep() {
  const { cart, total, pay, setPay, backToCart, submit } = useCart()
  const label = pay.debt ? 'Simpan sebagai utang' : pay.method === 'QRIS' ? 'Pembayaran QRIS sudah masuk' : 'Terima pembayaran'

  return (
    <>
      <button type="button" className="lnk2" onClick={backToCart}><Icon name="back" size={16} />Kembali ke keranjang</button>
      <h3>Pembayaran</h3>
      <div className="sumbox">
        {cart.map((l) => (
          <div key={l.key} className="mut" style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
            <span>{l.qty} x {l.name}</span>
            <span>{rp(l.price * l.qty)}</span>
          </div>
        ))}
        <div className="row" style={{ padding: '16px 0 0' }}>
          <span className="mut">Total tagihan</span>
          <span className="big">{rp(total)}</span>
        </div>
      </div>
      <div className="pb">
        <Seg full options={METHODS} value={pay.method} onChange={(m) => setPay({ method: m })} label="Metode pembayaran" />
        <Seg full options={STATUS} value={pay.debt ? '1' : '0'} onChange={(v) => setPay({ debt: v === '1' })} label="Status pembayaran" />
        {pay.debt ? <DebtFields pay={pay} setPay={setPay} /> : pay.method === 'Cash' ? <CashPanel total={total} cash={pay.cash} onChange={(v) => setPay({ cash: v })} /> : <QrisPanel />}
        {pay.err && <div className="bad" role="alert" style={{ fontSize: 12 }}>{pay.err}</div>}
      </div>
      <button type="button" className="btn pk" onClick={submit}>{label}</button>
    </>
  )
}
