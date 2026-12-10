import { createContext, useContext, useMemo, useState } from 'react'

const NavCtx = createContext(null)

export function NavProvider({ children }) {
  const [view, setViewRaw] = useState('dash')
  const [query, setQuery] = useState('')
  const [range, setRange] = useState('7')

  const value = useMemo(
    () => ({
      view, query, range, setQuery, setRange,
      setView: (v) => {
        setViewRaw(v)
        setQuery('')
      },
    }),
    [view, query, range],
  )
  return <NavCtx.Provider value={value}>{children}</NavCtx.Provider>
}

export const useNav = () => useContext(NavCtx)
