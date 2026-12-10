import { useMemo, useState } from 'react'
import CategoryTiles from '../ui/CategoryTiles'
import ProductGrid from './ProductGrid'
import Cart from './Cart'
import { useStore } from '../../context/StoreContext'
import { useCart } from '../../context/CartContext'
import { useNav } from '../../context/NavContext'

export default function Kasir() {
  const { items } = useStore()
  const { addItem } = useCart()
  const { query } = useNav()
  const [cat, setCat] = useState('Semua')

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((i) => !i.off && (cat === 'Semua' || i.cat === cat) && i.name.toLowerCase().includes(q))
  }, [items, cat, query])

  return (
    <div className="pos">
      <div className="pcol">
        <CategoryTiles value={cat} onChange={setCat} />
        <ProductGrid items={list} onAdd={addItem} />
      </div>
      <Cart />
    </div>
  )
}
