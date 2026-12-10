import Icon from '../ui/Icon'
import { rp } from '../../lib/format'

export default function PhotoboothCard({ item, onStart }) {
  return (
    <button type="button" className="it feat" onClick={() => onStart(item)}>
      <span className="ico"><Icon name="cam" size={24} /></span>
      <span>
        <b>Jasa Photobooth</b><br />
        <span className="lbl2">{rp(item.price)} per 10 menit, tanpa stok</span>
      </span>
      <span className="btn pk">Mulai sesi</span>
    </button>
  )
}
