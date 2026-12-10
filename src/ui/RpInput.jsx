import { useLayoutEffect, useRef } from 'react'
import { fmtRp, num } from '../../lib/format'

export default function RpInput({ value, onChange, placeholder = 'Rp0', ...rest }) {
  const ref = useRef(null)
  const caret = useRef(null)

  useLayoutEffect(() => {
    if (caret.current != null && ref.current) {
      try {
        ref.current.setSelectionRange(caret.current, caret.current)
      } catch {
        caret.current = null
      }
      caret.current = null
    }
  })

  const handle = (e) => {
    const el = e.target
    const pos = el.selectionStart == null ? el.value.length : el.selectionStart
    const digitsBefore = el.value.slice(0, pos).replace(/\D/g, '').length
    const digits = num(el.value).replace(/^0+(?=\d)/, '')
    const text = fmtRp(digits)
    let i = text.length
    if (digits) {
      i = text.startsWith('Rp') ? 2 : 0
      if (digitsBefore > 0) {
        let seen = 0
        for (i = 0; i < text.length; i++) {
          if (/\d/.test(text[i]) && ++seen === digitsBefore) {
            i++
            break
          }
        }
      }
    }
    caret.current = i
    onChange(digits)
  }

  return <input ref={ref} inputMode="numeric" autoComplete="off" placeholder={placeholder} value={fmtRp(value)} onChange={handle} {...rest} />
}
