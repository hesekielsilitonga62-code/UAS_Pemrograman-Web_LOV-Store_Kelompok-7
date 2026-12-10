import { CATEGORY_ICON } from '../../lib/constants'
import Icon from './Icon'

export default function ItemThumb({ item, size = 24 }) {
  return item.img ? <img src={item.img} alt="" /> : <Icon name={CATEGORY_ICON[item.cat]} size={size} />
}
