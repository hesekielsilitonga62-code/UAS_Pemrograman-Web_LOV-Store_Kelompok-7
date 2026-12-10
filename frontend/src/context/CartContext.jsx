import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useStore } from './StoreContext'
import { useToast } from '../hooks/useToast'
import { boothQuote, buildCheckout, cartTotal, cleanName } from '../lib/payment'

const CartCtx = createContext(null)

const INITIAL_PAY = { method: 'Cash', debt: false, cust: '', due: '', dp: '', cash: '', err: '' }
const INITIAL_BOOTH = { open: false, name: '', min: '10', err: '' }
let uid = 0

export function CartProvider({ children }) {
  const { items, svcItem, checkout } = useStore()
  const toast = useToast()
  const [cart, setCart] = useState([])
  const [step, setStep] = useState('cart')
  const [pay, setPayState] = useState(INITIAL_PAY)
  const [booth, setBooth] = useState(INITIAL_BOOTH)
  const [last, setLast] = useState(null)

  useEffect(() => {
    setCart((c) => {
      let changed = false
      const next = c.flatMap((l) => {
        if (l.svc) return [l]
        const it = items.find((i) => i.id === l.id)
        if (!it || it.off) {
          changed = true
          return []
        }
        if (it.price !== l.price || it.cost !== l.cost) {
          changed = true
          return [{ ...l, price: it.price, cost: it.cost }]
        }
        return [l]
      })
      return changed ? next : c
    })
  }, [items])

  const total = useMemo(() => cartTotal(cart), [cart])
  const count = useMemo(() => cart.reduce((a, l) => a + l.qty, 0), [cart])

  const setPay = useCallback((patch) => setPayState((p) => ({ ...p, err: '', ...patch })), [])

  const addItem = useCallback(
    (item) => {
      setLast(null)
      setStep('cart')
      if (item.svc) return setBooth((b) => ({ ...b, open: true }))
      const line = cart.find((l) => l.id === item.id && !l.svc)
      if (line) {
        if (line.qty >= item.stock) return toast('Stok tidak cukup')
        return setCart((c) => c.map((l) => (l === line ? { ...l, qty: l.qty + 1 } : l)))
      }
      if (item.stock < 1) return toast('Stok habis')
      setCart((c) => [...c, { key: 'p' + item.id, id: item.id, name: item.name, price: item.price, cost: item.cost, qty: 1 }])
    },
    [cart, toast],
  )

  const changeQty = useCallback(
    (key, delta) => {
      const line = cart.find((l) => l.key === key)
      if (!line) return
      const item = items.find((i) => i.id === line.id)
      if (delta > 0 && item && line.qty >= item.stock) return toast('Stok tidak cukup')
      setCart((c) => c.map((l) => (l.key === key ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0))
    },
    [cart, items, toast],
  )

  const removeLine = useCallback((key) => setCart((c) => c.filter((l) => l.key !== key)), [])

  const goPay = useCallback(() => {
    if (!cart.length) return false
    setStep('pay')
    setPayState((p) => ({ ...p, err: '' }))
    return true
  }, [cart.length])

  const backToCart = useCallback(() => {
    setStep('cart')
    setPayState((p) => ({ ...p, err: '' }))
  }, [])

  const submit = useCallback(async () => {
    let built
    try {
      built = buildCheckout({ cart, pay })
    } catch (e) {
      if (e.inline) setPayState((p) => ({ ...p, err: e.message }))
      else toast(e.message)
      return false
    }
    const tx = await checkout({ lines: built.lines, meta: built.meta })
    if (!tx) return false
    const { meta, total: t } = built
    setLast({ total: t, method: meta.method, cash: meta.cash, change: meta.change, cust: meta.cust, paid: meta.paid, due: meta.due, debt: !!meta.cust })
    toast(meta.cust ? `Tersimpan. Utang ${meta.cust}` : 'Transaksi tersimpan')
    setPayState((p) => ({ ...INITIAL_PAY, method: p.method }))
    setCart([])
    setStep('cart')
    return true
  }, [cart, pay, checkout, toast])

  const newTransaction = useCallback(() => setLast(null), [])

  const setBoothField = useCallback((patch) => setBooth((b) => ({ ...b, err: '', ...patch })), [])
  const closeBooth = useCallback(() => setBooth(INITIAL_BOOTH), [])
  const addBooth = useCallback(() => {
    const name = cleanName(booth.name)
    const quote = svcItem ? boothQuote(booth.min, svcItem.price, svcItem.cost) : null
    const err = !name ? 'Nama pelanggan wajib diisi.' : !quote ? 'Durasi minimal 10 menit, isi dengan angka.' : ''
    if (err) return setBooth((b) => ({ ...b, err }))
    setCart((c) => [
      ...c,
      { key: 'b' + ++uid, id: svcItem.id, name: `Photobooth - ${name} (${quote.minutes} mnt)`, cust: name, price: quote.price, cost: quote.cost, qty: 1, svc: true },
    ])
    setBooth(INITIAL_BOOTH)
  }, [booth, svcItem])

  const value = {
    cart, total, count, step, pay, booth, last,
    setPay, addItem, changeQty, removeLine, goPay, backToCart, submit, newTransaction,
    setBoothField, closeBooth, addBooth,
  }
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>
}

export const useCart = () => useContext(CartCtx)
