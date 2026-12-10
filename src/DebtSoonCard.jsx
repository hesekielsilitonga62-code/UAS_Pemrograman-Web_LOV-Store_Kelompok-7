import { useNav } from '../../context/NavContext'
import { dayDiff, dueText, rp } from '../../lib/format'
import { owed } from '../../lib/stats'

export default function DebtSoonCard({ data }) {
  const { setView } = useNav()
  return (
    <section className="card o7">
      <h3>Utang terdekat<button type="button" className="btn sm g" onClick={() => setView('utang')}>Lihat semua</button></h3>
      <div>
        {data.debts.length ? (
          data.debts.slice(0, 4).map((t) => (
            <div className="row" key={t.id}>
              <span>{t.cust}<br /><span className={dayDiff(t.due) < 0 ? 'bad' : 'mut'} style={{ fontSize: 12 }}>{dueText(t.due)}</span></span>
              <b>{rp(owed(t))}</b>
            </div>
          ))
        ) : (
          <p className="empty">Tidak ada utang yang belum lunas.</p>
        )}
      </div>
    </section>
  )
}
