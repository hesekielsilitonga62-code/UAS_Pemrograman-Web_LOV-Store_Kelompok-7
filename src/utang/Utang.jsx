import DebtCard from './DebtCard'
import { useStore } from '../../context/StoreContext'
import { useNav } from '../../context/NavContext'
import { rp } from '../../lib/format'
import { byDueDate, debtSummary } from '../../lib/stats'

export default function Utang() {
  const { tx } = useStore()
  const { query } = useNav()
  const s = debtSummary(tx)
  const q = query.trim().toLowerCase()
  const list = s.list.filter((t) => !q || (t.cust || '').toLowerCase().includes(q)).sort(byDueDate)

  return (
    <div id="list">
      <div className="g3" style={{ marginBottom: 16 }}>
        <div className="card"><p className="mut">Total utang belum lunas</p><div className="big">{rp(s.total)}</div><p className="mut">{s.list.length} transaksi</p></div>
        <div className="card"><p className="mut">Sudah lewat jatuh tempo</p><div className="big" style={{ color: 'var(--hot)' }}>{rp(s.lateTotal)}</div><p className="mut">{s.lateCount} transaksi</p></div>
        <div className="card"><p className="mut">Jatuh tempo 7 hari ke depan</p><div className="big">{s.soonCount}</div><p className="mut">transaksi</p></div>
      </div>
      {list.length ? (
        list.map((t) => <DebtCard key={t.id} t={t} />)
      ) : (
        <div className="card">
          <p className="empty">
            {s.list.length ? 'Tidak ada utang atas nama itu.' : 'Tidak ada utang yang belum lunas. Utang baru dicatat dari Kasir: pilih Utang, isi nama dan tanggal bayar sebelum.'}
          </p>
        </div>
      )}
    </div>
  )
}
