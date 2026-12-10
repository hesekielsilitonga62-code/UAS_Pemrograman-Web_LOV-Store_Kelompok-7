import { useCart } from '../../context/CartContext'
import { useStore } from '../../context/StoreContext'
import { boothQuote } from '../../lib/payment'
import { rp } from '../../lib/format'

export default function PhotoboothForm() {
  const { booth, setBoothField, addBooth, closeBooth } = useCart()
  const { svcItem } = useStore()
  const quote = svcItem ? boothQuote(booth.min, svcItem.price, svcItem.cost) : null

  const onKey = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addBooth()
    }
  }

  return (
    <div className="pb">
      <b className="lbl">Photobooth</b>
      <div className="two">
        <div>
          <label htmlFor="pn">Nama pelanggan (wajib)</label>
          <input id="pn" maxLength={40} autoComplete="off" autoFocus value={booth.name} aria-invalid={booth.err ? 'true' : undefined}
            onChange={(e) => setBoothField({ name: e.target.value })} onKeyDown={onKey} />
        </div>
        <div>
          <label htmlFor="pm">Menit</label>
          <input id="pm" type="number" min="10" step="10" value={booth.min} onChange={(e) => setBoothField({ min: e.target.value })} onKeyDown={onKey} />
        </div>
      </div>
      <div className="mut" id="pp">{quote ? `${rp(quote.price)} untuk ${quote.minutes} menit` : 'Durasi minimal 10 menit'}</div>
      {booth.err && <div className="bad" role="alert" style={{ fontSize: 12 }}>{booth.err}</div>}
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" className="btn" onClick={addBooth}>Masukkan ke keranjang</button>
        <button type="button" className="btn g" onClick={closeBooth}>Batal</button>
      </div>
    </div>
  )
}
