export const DAY = 864e5

export const rp = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID')

export const num = (v) => String(v == null ? '' : v).replace(/\D/g, '')

export const fmtRp = (v) => (v === '' || v == null ? '' : 'Rp' + Number(v).toLocaleString('id-ID'))

export const compact = (n) =>
  n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'jt' : n >= 1000 ? Math.round(n / 1000) + 'rb' : String(Math.round(n))

const pad = (n) => String(n).padStart(2, '0')
export const pad2 = pad

export const startOfDay = (ms) => new Date(ms).setHours(0, 0, 0, 0)

export const todayISO = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export const dayDiff = (iso) => Math.round((new Date(iso + 'T00:00:00') - new Date(todayISO() + 'T00:00:00')) / DAY)

export const fmtDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

export const dueText = (iso) => {
  if (!iso) return ''
  const d = dayDiff(iso)
  return d < 0 ? `Terlambat ${-d} hari` : d === 0 ? 'Jatuh tempo hari ini' : `${d} hari lagi (${fmtDate(iso)})`
}

export function dateLabel(ms) {
  const d = new Date(ms)
  const diff = Math.round((startOfDay(Date.now()) - startOfDay(ms)) / DAY)
  const label =
    diff === 0
      ? 'Hari ini'
      : diff === 1
        ? 'Kemarin'
        : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  const time = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  return { label, time }
}

export const longDate = (d = new Date()) =>
  d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
