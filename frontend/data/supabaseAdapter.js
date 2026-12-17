import { createClient } from '@supabase/supabase-js'

const must = ({ data, error }) => {
  if (error) throw new Error(error.message)
  return data
}

const mapItem = (r) => ({
  id: r.id, name: r.name, cat: r.cat, price: r.price, cost: r.cost, stock: r.stock,
  svc: r.svc, off: r.off, img: r.img || '',
})

const mapTx = (r) => ({
  id: r.id,
  t: new Date(r.created_at).getTime(),
  total: r.total, profit: r.profit, method: r.method, paid: r.paid,
  cust: r.cust, due: r.due, cash: r.cash, change: r.change ?? 0, void: r.void,
  lines: (r.transaction_lines || [])
    .sort((a, b) => a.id - b.id)
    .map((l) => ({ id: l.item_id, name: l.name, price: l.price, cost: l.cost, qty: l.qty, svc: l.svc, cust: l.cust || '' })),
  pays: (r.payments || []).map((p) => ({ t: new Date(p.created_at).getTime(), amt: p.amount })),
})

export function createSupabaseAdapter(url, key, client) {
  const sb = client || createClient(url, key)
  const TABLES = ['items', 'transactions', 'transaction_lines', 'payments', 'settings']

  return {
    name: 'supabase',

    async load() {
      const [items, tx, settings] = await Promise.all([
        sb.from('items').select('*').order('id'),
        sb.from('transactions').select('*, transaction_lines(*), payments(*)').order('created_at', { ascending: false }).limit(5000),
        sb.from('settings').select('*').eq('key', 'qris'),
      ]).then((r) => r.map(must))
      return {
        items: items.map(mapItem),
        tx: tx.map(mapTx).reverse(),
        qris: settings[0]?.value || '',
      }
    },

    subscribe(cb) {
      const ch = sb.channel('lov-realtime')
      TABLES.forEach((table) => ch.on('postgres_changes', { event: '*', schema: 'public', table }, cb))
      ch.subscribe()
      return () => sb.removeChannel(ch)
    },

    async checkout({ lines, meta }) {
      const payload = lines.map((l) => ({ item_id: l.id, name: l.name, qty: l.qty, price: l.price, cost: l.cost, svc: !!l.svc, cust: l.cust || '' }))
      const id = must(await sb.rpc('checkout', { lines: payload, meta }))
      return { id }
    },

    async payDebt(txId, amount) {
      must(await sb.rpc('pay_debt', { tx: txId, amount }))
    },

    async voidTx(txId) {
      must(await sb.rpc('void_tx', { tx: txId }))
    },

    async addItem(item) {
      const row = { name: item.name, cat: item.cat, price: item.price, cost: item.cost, stock: item.stock, img: item.img || null }
      return mapItem(must(await sb.from('items').insert(row).select().single()))
    },

    async updateItem(id, patch) {
      const { price, cost, plus = 0, img } = patch
      if (price !== undefined || cost !== undefined || plus) {
        must(await sb.rpc('update_item', { item: id, new_price: price ?? null, new_cost: cost ?? null, plus }))
      }
      if (img !== undefined) must(await sb.from('items').update({ img: img || null }).eq('id', id))
    },

    async archiveItem(id) {
      must(await sb.from('items').update({ off: true }).eq('id', id))
    },

    async setQris(dataUrl) {
      must(await sb.from('settings').upsert({ key: 'qris', value: dataUrl }))
    },
  }
}
