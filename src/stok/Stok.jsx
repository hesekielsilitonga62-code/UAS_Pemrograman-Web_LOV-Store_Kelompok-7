import { useMemo, useState } from 'react'
import CategoryTiles from '../ui/CategoryTiles'
import AddItemForm from './AddItemForm'
import StockRow from './StockRow'
import { useStore } from '../../context/StoreContext'
import { useNav } from '../../context/NavContext'

export default function Stok() {
  const { items } = useStore()
  const { query } = useNav()
  const [cat, setCat] = useState('Semua')
  const [editId, setEditId] = useState(null)

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((i) => !i.off && (cat === 'Semua' || i.cat === cat) && i.name.toLowerCase().includes(q))
  }, [items, cat, query])

  return (
    <div className="stack-y">
      <AddItemForm />
      <CategoryTiles value={cat} onChange={setCat} />
      <div className="card wrap" id="list">
        <p className="mut" style={{ marginBottom: 16 }}>Tekan Edit untuk mengubah harga, modal, stok, atau foto barang.</p>
        <table className="stoktbl">
          <tbody>
            <tr><th>Barang</th><th>Harga jual</th><th>Modal</th><th>Stok</th><th /></tr>
            {list.map((i) => (
              <StockRow key={i.id} item={i} editing={editId === i.id} onEdit={setEditId} onClose={() => setEditId(null)} />
            ))}
          </tbody>
        </table>
        {!list.length && <p className="empty">Tidak ada barang yang cocok.</p>}
      </div>
    </div>
  )
}
