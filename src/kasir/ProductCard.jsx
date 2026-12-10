import Icon from '../ui/Icon'
import { CATEGORY_ICON, CATEGORY_TINT } from '../../lib/constants'
import { rp } from '../../lib/format'

export default function ProductCard({ item, onAdd }) {
  const out = item.stock < 1
  return (
    <button type="button" className={'it' + (out ? ' out' : '')} onClick={() => onAdd(item)} data-item={item.id}>
      <span className="ph" style={{ background: CATEGORY_TINT[item.cat] || '#EAF0FB' }}>
        {item.img ? <img src={item.img} alt={item.name} loading="lazy" /> : <Icon name={CATEGORY_ICON[item.cat]} size={40} />}
      </span>
      <span className="ib">
        <span className="nm2">{item.name}</span>
        <span className="pr2">{rp(item.price)}</span>
        <span className="st">{out ? 'Habis' : item.stock <= 5 ? <span className="chip2 warn">Sisa {item.stock}</span> : 'Stok ' + item.stock}</span>
      </span>
      <span className="add"><Icon name="plus" size={16} /></span>
    </button>
  )
}
