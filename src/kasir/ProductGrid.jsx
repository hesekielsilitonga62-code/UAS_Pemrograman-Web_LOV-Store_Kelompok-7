import ProductCard from './ProductCard'
import PhotoboothCard from './PhotoboothCard'

export default function ProductGrid({ items, onAdd }) {
  const sorted = [...items].sort((a, b) => Number(b.svc) - Number(a.svc))
  return (
    <div className="items" id="list">
      {sorted.map((i) => (i.svc ? <PhotoboothCard key={i.id} item={i} onStart={onAdd} /> : <ProductCard key={i.id} item={i} onAdd={onAdd} />))}
      {!sorted.length && <p className="empty">Tidak ada barang yang cocok. Coba kata kunci atau kategori lain.</p>}
    </div>
  )
}
