import { useMemo } from 'react'
import { useStore } from '../../context/StoreContext'
import { useNav } from '../../context/NavContext'
import { useNow } from '../../hooks/useNow'
import { buildDashboard } from '../../lib/stats'
import Hero from './Hero'
import MiniStats from './MiniStats'
import ProfitCard from './ProfitCard'
import RevenueChart from './RevenueChart'
import CategoryDonut from './CategoryDonut'
import RestockCard from './RestockCard'
import DebtSoonCard from './DebtSoonCard'
import TopSellers from './TopSellers'
import RecentTransactions from './RecentTransactions'

export default function Dashboard() {
  const { items, tx } = useStore()
  const { range, setRange } = useNav()
  const now = useNow(30000)
  const data = useMemo(() => buildDashboard({ items, tx, range, now }), [items, tx, range, now])
  const updatedAt = useMemo(
    () => new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    [items, tx, range, now], // eslint-disable-line react-hooks/exhaustive-deps
  )

  return (
    <div className="dgrid">
      <div className="col">
        <Hero data={data} range={range} onRange={setRange} />
        <MiniStats data={data} />
        <section className="card o4">
          <h3>
            Revenue dan profit
            <span className="live"><i />Live</span>
            <small>{data.chart.sub}. Diperbarui {updatedAt}</small>
          </h3>
          <RevenueChart chart={data.chart} updatedAt={updatedAt} />
        </section>
        <RecentTransactions data={data} />
      </div>
      <div className="col">
        <ProfitCard data={data} />
        <CategoryDonut data={data} />
        <RestockCard data={data} />
        <DebtSoonCard data={data} />
        <TopSellers data={data} />
      </div>
    </div>
  )
}
