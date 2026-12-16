import { useEffect, useState } from 'react'

export function useNow(ms = 30000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden) setNow(Date.now())
    }, ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}
