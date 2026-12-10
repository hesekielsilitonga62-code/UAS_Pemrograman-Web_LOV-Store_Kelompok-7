import { CATEGORY_ICON } from '../../lib/constants'
import Icon from './Icon'

export default function CategoryTiles({ value, onChange }) {
  return (
    <div className="tiles">
      {Object.keys(CATEGORY_ICON).map((c) => (
        <button key={c} type="button" className={'tile' + (c === value ? ' on' : '')} onClick={() => onChange(c)}>
          <Icon name={CATEGORY_ICON[c]} size={16} />
          {c}
        </button>
      ))}
    </div>
  )
}
