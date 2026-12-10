import { useEffect, useRef, useState } from 'react'
import Icon from '../ui/Icon'
import '../../styles/chat.css'

const OFFLINE = 'Server chatbot belum berjalan. Jalankan npm run server.'

export default function ChatPanel({ endpoint, getPayload, title, subtitle, intro, suggestions = [], placeholder = 'Tulis pertanyaan' }) {
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const end = useRef(null)

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }, [msgs, busy, open])

  const send = async (raw) => {
    const content = raw.trim()
    if (!content || busy) return
    const next = [...msgs, { role: 'user', content }]
    setMsgs(next)
    setText('')
    setBusy(true)
    try {
      const history = next.filter((m) => !m.error).map(({ role, content: c }) => ({ role, content: c }))
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, ...getPayload() }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || OFFLINE)
      setMsgs([...next, { role: 'assistant', content: data.reply }])
    } catch (e) {
      setMsgs([...next, { role: 'assistant', content: e.name === 'TypeError' ? OFFLINE : e.message, error: true }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button type="button" className="chatfab" aria-label={open ? 'Tutup chat' : 'Buka chat'} onClick={() => setOpen((o) => !o)}>
        <Icon name={open ? 'x' : 'chat'} size={24} />
      </button>
      {open && (
        <div className="chatbox" role="dialog" aria-label={title}>
          <div className="chathd">
            <b>{title}</b>
            <span className="mut">{subtitle}</span>
          </div>
          <div className="chatlist">
            {intro && <div className="chatmsg assistant">{intro}</div>}
            {!msgs.length && suggestions.length > 0 && (
              <div className="chatsug">
                {suggestions.map((s) => (
                  <button key={s} type="button" className="qk" onClick={() => send(s)}>{s}</button>
                ))}
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={'chatmsg ' + m.role + (m.error ? ' err' : '')}>{m.content}</div>
            ))}
            {busy && <div className="chatmsg assistant mut">Mengetik…</div>}
            <div ref={end} />
          </div>
          <div className="chatin">
            <input
              value={text}
              placeholder={placeholder}
              aria-label="Pesan"
              autoComplete="off"
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send(text)}
            />
            <button type="button" className="btn pk" disabled={busy || !text.trim()} onClick={() => send(text)}>Kirim</button>
          </div>
        </div>
      )}
    </>
  )
}
