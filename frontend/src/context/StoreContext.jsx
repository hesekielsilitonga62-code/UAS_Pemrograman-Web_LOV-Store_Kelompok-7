import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { adapter, usingDatabase } from '../data'
import { useToast } from '../hooks/useToast'

const StoreCtx = createContext(null)

export function StoreProvider({ children }) {
  const toast = useToast()
  const [data, setData] = useState({ items: [], tx: [], qris: '' })
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    try {
      setData(await adapter.load())
      setStatus('ready')
      setError('')
    } catch (e) {
      setStatus('error')
      setError(e.message)
    }
  }, [])

  useEffect(() => {
    reload()
    return adapter.subscribe(reload)
  }, [reload])

  const run = useCallback(
    async (fn) => {
      try {
        const result = await fn()
        await reload()
        return result === undefined ? true : result
      } catch (e) {
        toast(e.message)
        return false
      }
    },
    [reload, toast],
  )

  const actions = useMemo(
    () => ({
      checkout: (payload) => run(() => adapter.checkout(payload)),
      payDebt: (txId, amount) => run(() => adapter.payDebt(txId, amount)),
      voidTx: (txId) => run(() => adapter.voidTx(txId)),
      addItem: (item) => run(() => adapter.addItem(item)),
      updateItem: (id, patch) => run(() => adapter.updateItem(id, patch)),
      archiveItem: (id) => run(() => adapter.archiveItem(id)),
      setQris: (dataUrl) => run(() => adapter.setQris(dataUrl)),
      restock: (id, n) => run(() => adapter.updateItem(id, { plus: n })),
    }),
    [run],
  )

  const value = useMemo(
    () => ({
      ...data,
      status,
      error,
      reload,
      usingDatabase,
      svcItem: data.items.find((i) => i.svc && !i.off),
      ...actions,
    }),
    [data, status, error, reload, actions],
  )

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export const useStore = () => useContext(StoreCtx)
