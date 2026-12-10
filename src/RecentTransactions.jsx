import DateLabel from '../ui/DateLabel'
import { useNav } from '../../context/NavContext'
import { rp } from '../../lib/format'
import { linesSummary, owed } from '../../lib/stats'

export default function RecentTransactions({ data }) {
  const { setView } = useNav()
  return (
    <section className="card o8">
      <h3>Transaksi terakhir<button type="button" className="btn sm g" onClick={() => setView('trx')}>Lihat semua</button></h3>
      <div>
        {data.recent.length ? (
          data.recent.map((t) => (
            <div className="row" key={t.id}>
              <span>
                <DateLabel ms={t.t} /> <span className={'chip2 ' + (owed(t) > 0 ? 'late' : 'ok')}>{owed(t) > 0 ? 'Utang' : 'Lunas'}</span>
                <br /><span className="mut">{linesSummary(t.lines)}</span>
              </span>
              <span style={{ textAlign: 'right' }}><b>{rp(t.total)}</b><br /><span className="ok mut">profit {rp(t.profit)}</span></span>
            </div>
          ))
        ) : (
          <>
            <p className="empty">Belum ada transaksi. Catat penjualan pertama di menu Kasir, nanti langsung muncul di sini.</p>
            <button type="button" className="btn" style={{ marginTop: 16 }} onClick={() => setView('pos')}>Buka Kasir</button>
          </>
        )}
      </div>
    </section>
  )
}
