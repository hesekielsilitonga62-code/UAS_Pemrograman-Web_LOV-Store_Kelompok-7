import { buildDashboard, debtSummary, activeItems, isLive, owed } from './stats'
import { DAY, dayDiff, todayISO } from './format'

const RANGES = ['1', '7', 'all']

export function buildSnapshot({ items, tx, now = Date.now() }) {
  const since = now - 30 * DAY
  const sold = {}
  tx.filter(isLive)
    .filter((t) => t.t >= since)
    .forEach((t) => t.lines.forEach((l) => { sold[l.id] = (sold[l.id] || 0) + l.qty }))

  const periode = RANGES.map((range) => {
    const d = buildDashboard({ items, tx, range, now })
    return {
      periode: d.label,
      omzet: d.rev,
      profit: d.profit,
      jumlahTransaksi: d.count,
      rataRataPerTransaksi: Math.round(d.avg),
      sesiPhotobooth: d.sessions,
      terlaris: d.top.map(([nama, qty]) => ({ nama, qty })),
      omzetPerKategori: d.categories.map((c) => ({ kategori: c.name, omzet: c.value })),
    }
  })

  const debt = debtSummary(tx)

  return {
    tanggalHariIni: todayISO(),
    periode,
    barang: activeItems(items).map((i) => ({
      nama: i.name,
      kategori: i.cat,
      hargaJual: i.price,
      modal: i.cost,
      stok: i.svc ? null : i.stock,
      jasa: !!i.svc,
      terjual30Hari: sold[i.id] || 0,
    })),
    utang: {
      total: debt.total,
      jumlahTerlambat: debt.lateCount,
      daftar: debt.list.map((t) => ({
        nama: t.cust,
        sisa: owed(t),
        total: t.total,
        bayarSebelum: t.due,
        terlambat: dayDiff(t.due) < 0,
      })),
    },
  }
}
