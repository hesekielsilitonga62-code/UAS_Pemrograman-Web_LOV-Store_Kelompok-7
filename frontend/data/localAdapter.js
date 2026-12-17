import { SEED_ITEMS } from './seed'

const KEY = 'lov-store-v1'
const listeners = new Set()
const emit = () => listeners.forEach((f) => f())

const fresh = () => ({ items: SEED_ITEMS.map((i) => ({ ...i })), tx: [], qris: '' })

function normalize(s) {
  s.items = s.items.map((term, i) => ({ off: false, img: '', svc: false, ...term, id: term.id ?? i + 1 }))
  s.tx = (s.tx || []).map((term, i) => ({
    paid: term.total, method: 'Cash', cust: null, due: null, cash: null, change: 0, pays: [], ...term,
    id: term.id ?? i + 1,
    method: !term.method || term.method === 'Tunai' ? 'Cash' : term.method,
  }))
  s.qris = s.qris || ''
  return s
}

function read() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s && Array.isArray(s.items)) return normalize(s)
  } catch {
    return fresh()
  }
  return fresh()
}

function write(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    throw new Error('Penyimpanan penuh. Pakai gambar yang lebih kecil atau hapus foto lain.')
  }
  emit()
}

const isInt = (v, min) => Number.isInteger(v) && v >= min

export const localAdapter = {
  name: 'local',

  async load() {
    return read()
  },

  subscribe(cb) {
    listeners.add(cb)
    const onStorage = (e) => e.key === KEY && cb()
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(cb)
      window.removeEventListener('storage', onStorage)
    }
  },

  async checkout({ lines, meta }) {
    const s = read()
    for (const l of lines) {
      if (l.svc) continue
      const it = s.items.find((i) => i.id === l.id)
      if (!it || it.stock < l.qty) throw new Error(`Stok ${l.name} tidak cukup`)
    }
    lines.forEach((l) => {
      if (!l.svc) s.items.find((i) => i.id === l.id).stock -= l.qty
    })
    const total = lines.reduce((a, l) => a + l.price * l.qty, 0)
    const profit = lines.reduce((a, l) => a + (l.price - l.cost) * l.qty, 0)
    const now = Date.now()
    const tx = {
      id: s.tx.reduce((m, t) => Math.max(m, t.id), 0) + 1,
      t: now, lines, total, profit, ...meta,
      pays: meta.paid ? [{ t: now, amt: meta.paid }] : [],
      void: false,
    }
    s.tx.push(tx)
    write(s)
    return tx
  },

  async payDebt(txId, amount) {
    const s = read()
    const t = s.tx.find((x) => x.id === txId)
    if (!t || t.void) throw new Error('Transaksi tidak ditemukan atau sudah dibatalkan')
    const left = t.total - t.paid
    if (!isInt(amount, 1)) throw new Error('Isi jumlah bayar: angka bulat minimal 1')
    if (amount > left) throw new Error('Jumlah melebihi sisa utang')
    t.paid += amount
    t.pays.push({ t: Date.now(), amt: amount })
    write(s)
  },

  async voidTx(txId) {
    const s = read()
    const t = s.tx.find((x) => x.id === txId)
    if (!t || t.void) return
    t.void = true
    t.lines.forEach((l) => {
      const it = !l.svc && s.items.find((i) => i.id === l.id)
      if (it) it.stock += l.qty
    })
    write(s)
  },

  async addItem(item) {
    const s = read()
    const created = { ...item, id: s.items.reduce((m, i) => Math.max(m, i.id), 0) + 1, svc: false, off: false }
    s.items.push(created)
    write(s)
    return created
  },

  async updateItem(id, patch) {
    const s = read()
    const it = s.items.find((i) => i.id === id)
    if (!it) throw new Error('Barang tidak ditemukan')
    if (patch.price !== undefined) it.price = patch.price
    if (patch.cost !== undefined) it.cost = patch.cost
    if (patch.plus) it.stock += patch.plus
    if (patch.img !== undefined) it.img = patch.img
    write(s)
  },

  async archiveItem(id) {
    const s = read()
    const it = s.items.find((i) => i.id === id)
    if (it) it.off = true
    write(s)
  },

  async setQris(dataUrl) {
    const s = read()
    s.qris = dataUrl
    write(s)
  },
}
