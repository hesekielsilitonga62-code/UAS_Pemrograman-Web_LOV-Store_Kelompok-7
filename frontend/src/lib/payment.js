import { todayISO, num, rp } from './format'
import { PHOTOBOOTH_BLOCK_MINUTES } from './constants'

export const cartTotal = (cart) => cart.reduce((a, l) => a + l.price * l.qty, 0)
export const cartProfit = (cart) => cart.reduce((a, l) => a + (l.price - l.cost) * l.qty, 0)
export const cashValue = (cash) => (String(cash).trim() === '' ? 0 : Number(cash) || 0)

export function changeInfo(total, cash) {
  if (String(cash).trim() === '') return { kind: 'idle', label: 'Masukkan uang pembeli', amount: 0 }
  const c = cashValue(cash)
  return c < total
    ? { kind: 'short', label: 'Uang kurang', amount: total - c }
    : { kind: 'ok', label: 'Kembalian', amount: c - total }
}

export function boothQuote(minutes, unitPrice, unitCost) {
  const raw = String(minutes).trim()
  const m = Number(raw)
  if (raw === '' || !Number.isInteger(m) || m < PHOTOBOOTH_BLOCK_MINUTES) return null
  const blocks = Math.ceil(m / PHOTOBOOTH_BLOCK_MINUTES)
  return { minutes: m, price: unitPrice * blocks, cost: unitCost * blocks }
}

export const cleanName = (s) => String(s).replace(/\s+/g, ' ').trim()

const inlineError = (msg) => Object.assign(new Error(msg), { inline: true })

export function validateDebt({ cust, due, dp }, total) {
  const name = cleanName(cust)
  const dpRaw = String(dp).trim()
  const dpNum = dpRaw === '' ? 0 : Number(dpRaw)
  if (!name) return 'Nama yang berutang wajib diisi.'
  if (!due) return 'Tanggal bayar sebelum wajib diisi.'
  if (due < todayISO()) return 'Tanggal tidak boleh sebelum hari ini.'
  if (!Number.isInteger(dpNum) || dpNum < 0 || dpNum >= total) return 'DP harus angka bulat, minimal 0 dan kurang dari total.'
  return ''
}

export function buildCheckout({ cart, pay }) {
  if (!cart.length) throw new Error('Keranjang masih kosong.')
  if (cart.some((l) => l.svc && !cleanName(l.cust || ''))) throw new Error('Photobooth harus ada nama pelanggan')
  const total = cartTotal(cart)
  const lines = cart.map((l) => ({ id: l.id, name: l.name, price: l.price, cost: l.cost, qty: l.qty, svc: !!l.svc, cust: l.cust || '' }))
  const meta = { method: pay.method, paid: total, cust: null, due: null, cash: null, change: 0 }
  if (pay.debt) {
    const err = validateDebt(pay, total)
    if (err) throw inlineError(err)
    meta.paid = Number(num(pay.dp) || 0)
    meta.cust = cleanName(pay.cust)
    meta.due = pay.due
  } else if (pay.method === 'Cash') {
    const empty = String(pay.cash).trim() === ''
    const c = cashValue(pay.cash)
    if (empty) throw inlineError('Isi uang pembeli dulu.')
    if (c < total) throw inlineError('Uang pembeli kurang ' + rp(total - c) + '.')
    meta.cash = c
    meta.change = c - total
  }
  return { lines, meta, total }
}
