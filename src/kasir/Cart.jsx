import Icon from '../ui/Icon'
import PaymentStep from './PaymentStep'
import SuccessPanel from './SuccessPanel'
import PhotoboothForm from './PhotoboothForm'
import { useCart } from '../../context/CartContext'
import { rp } from '../../lib/format'

export default function Cart() {
  const { cart, total, step, last, booth, changeQty, removeLine, goPay } = useCart()

  let body
  if (last) body = <SuccessPanel />
  else if (step === 'pay' && cart.length) body = <PaymentStep />
  else
    body = (
      <>
        <h3>Keranjang</h3>
        <div>
          {cart.length ? (
            cart.map((l) => (
              <div className="row" key={l.key}>
                <span>{l.name}<br /><span className="mut">{rp(l.price)}</span></span>
                <span className="qty">
                  {!l.svc && <button type="button" aria-label="Kurangi" onClick={() => changeQty(l.key, -1)}><Icon name="minus" size={16} /></button>}
                  <b>{l.qty}</b>
                  {!l.svc && <button type="button" aria-label="Tambah" onClick={() => changeQty(l.key, 1)}><Icon name="plus" size={16} /></button>}
                  <button type="button" aria-label="Hapus" onClick={() => removeLine(l.key)}><Icon name="x" size={16} /></button>
                </span>
              </div>
            ))
          ) : (
            <p className="empty">Klik barang di sebelah kiri untuk memasukkannya ke sini. Untuk photobooth, klik kartu Jasa Photobooth.</p>
          )}
        </div>
        {cart.length > 0 && (
          <>
            <div className="row" style={{ padding: 0 }}><span className="mut">Total</span><span className="big">{rp(total)}</span></div>
            <button type="button" className="btn pk" onClick={goPay}>Lanjut ke pembayaran</button>
          </>
        )}
        {booth.open && <PhotoboothForm />}
      </>
    )

  return <aside className="card cart" id="cart">{body}</aside>
}
