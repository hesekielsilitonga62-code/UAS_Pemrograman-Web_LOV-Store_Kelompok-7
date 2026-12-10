import { useCart } from '../../context/CartContext'
import { useNav } from '../../context/NavContext'
import { rp } from '../../lib/format'

export default function FloatingCartBar() {
  const { view } = useNav()
  const { cart, count, total, last, step, goPay } = useCart()
  const show = view === 'pos' && cart.length > 0 && !last && step !== 'pay'

  const pay = () => {
    goPay()
    if (window.innerWidth <= 960) document.getElementById('cart')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="fbar" id="fbar" hidden={!show}>
      <span><span className="lbl2">{count} item</span><br /><b>{rp(total)}</b></span>
      <button type="button" className="btn pk" onClick={pay}>Bayar</button>
    </div>
  )
}
