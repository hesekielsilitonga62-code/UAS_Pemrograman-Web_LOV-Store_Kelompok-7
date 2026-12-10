import { useStore } from '../../context/StoreContext'
import { useToast } from '../../hooks/useToast'
import { rp } from '../../lib/format'

export default function RestockCard({ data }) {
  const { restock } = useStore()
  const toast = useToast()
  const { low, stockCost } = data

  const quick = async (item) => {
    if (await restock(item.id, 10)) toast(`${item.name} +10`)
  }

  return (
    <section className="card o6">
      <h3>Perlu restock<small>Stok 5 atau kurang</small></h3>
      <div>
        {low.length ? (
          low.slice(0, 4).map((i) => (
            <div className="row" key={i.id}>
              <span>{i.name}<br /><span className="mut">sisa <b className="bad">{i.stock}</b></span></span>
              <button type="button" className="btn sm" onClick={() => quick(i)}>+10 stok</button>
            </div>
          ))
        ) : (
          <p className="empty">Semua barang masih di atas 5. Kalau ada yang menipis, muncul di sini.</p>
        )}
      </div>
      {low.length > 4 && <p className="mut" style={{ marginTop: 8 }}>+{low.length - 4} barang lain. Lihat semuanya di menu Stok.</p>}
      <p className="mut" style={{ marginTop: 16 }}>Modal tertahan di stok: {rp(stockCost)}</p>
    </section>
  )
}
