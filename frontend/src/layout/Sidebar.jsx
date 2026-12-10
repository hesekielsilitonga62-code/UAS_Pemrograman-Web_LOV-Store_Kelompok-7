import Icon from '../ui/Icon'
import { useNav } from '../../context/NavContext'
import { useStore } from '../../context/StoreContext'
import { debtSummary } from '../../lib/stats'
import { rp } from '../../lib/format'

const MENU = [
  { key: 'dash', label: 'Dashboard', icon: 'grid' },
  { key: 'pos', label: 'Kasir', icon: 'cart' },
  { key: 'trx', label: 'Transaksi', icon: 'receipt' },
  { key: 'utang', label: 'Utang', icon: 'wallet' },
  { key: 'stok', label: 'Stok', icon: 'box' },
]

export default function Sidebar() {
  const { view, setView } = useNav()
  const { tx } = useStore()
  const s = debtSummary(tx)

  return (
    <nav aria-label="Menu utama">
      <div className="logo">LOV<span>STORE</span></div>
      {MENU.map((m) => (
        <button key={m.key} type="button" className={view === m.key ? 'on' : ''} onClick={() => setView(m.key)} aria-current={view === m.key ? 'page' : undefined}>
          <Icon name={m.icon} size={24} />
          {m.label}
        </button>
      ))}
      <div className="sidecard" id="sidecard">
        <span className="lbl2">Piutang belum lunas</span>
        <b>{rp(s.total)}</b>
        <span className="lbl2">{s.lateCount ? `${s.lateCount} sudah terlambat` : s.list.length ? `${s.list.length} transaksi` : 'Tidak ada utang'}</span>
        <button type="button" className="btn sm pk" onClick={() => setView('utang')}>Lihat utang</button>
      </div>
    </nav>
  )
}
