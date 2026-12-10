import { useMemo, useState } from 'react'
import Seg from '../ui/Seg'
import TransactionItem from './TransactionItem'
import { useStore } from '../../context/StoreContext'
import { useNav } from '../../context/NavContext'
import { PERIODS } from '../../lib/constants'
import { rp } from '../../lib/format'
import { isLive, periodStart, statusOf, sumProfit, sumTotal } from '../../lib/stats'

const STATUSES = [{ key: 'all', label: 'Semua' }, { key: 'lunas', label: 'Lunas' }, { key: 'utang', label: 'Utang' }, { key: 'batal', label: 'Batal' }]
const MAX_ROWS = 100

export default function Transaksi() {
  const { tx } = useStore()
  const { range, setRange, query, setView } = useNav()
  const [status, setStatus] = useState('all')

  const list = useMemo(() => {
    const from = periodStart(range)
    const q = query.trim().toLowerCase()
    return tx
      .filter((t) => t.t >= from && (status === 'all' || statusOf(t) === status) &&
        (!q || t.lines.some((l) => l.name.toLowerCase().includes(q)) || (t.cust || '').toLowerCase().includes(q)))
      .reverse()
  }, [tx, range, status, query])

  const live = list.filter(isLive)

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Seg options={PERIODS} value={range} onChange={setRange} label="Periode" />
        <Seg options={STATUSES} value={status} onChange={setStatus} label="Status" />
      </div>
      <div id="list">
        {!list.length ? (
          <div className="card">
            {tx.length ? (
              <p className="empty">Tidak ada transaksi yang cocok dengan filter atau kata kunci ini. Coba pilih periode Semua atau hapus kata kunci.</p>
            ) : (
              <>
                <p className="empty">Belum ada transaksi. Catat penjualan pertama di menu Kasir, nanti riwayatnya muncul di sini.</p>
                <button type="button" className="btn" style={{ marginTop: 16 }} onClick={() => setView('pos')}>Buka Kasir</button>
              </>
            )}
          </div>
        ) : (
          <>
            <div className="g3" style={{ marginBottom: 16 }}>
              <div className="card"><p className="mut">Jumlah transaksi</p><div className="big">{list.length}</div></div>
              <div className="card"><p className="mut">Revenue (tanpa yang batal)</p><div className="big">{rp(sumTotal(live))}</div></div>
              <div className="card"><p className="mut">Profit (tanpa yang batal)</p><div className="big">{rp(sumProfit(live))}</div></div>
            </div>
            {list.slice(0, MAX_ROWS).map((t) => <TransactionItem key={t.id} t={t} />)}
            {list.length > MAX_ROWS && <p className="mut">Menampilkan {MAX_ROWS} transaksi terbaru.</p>}
          </>
        )}
      </div>
    </div>
  )
}
