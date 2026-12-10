import ChatPanel from './ChatPanel'
import { useStore } from '../../context/StoreContext'
import { buildSnapshot } from '../../lib/chatContext'

const SUGGESTIONS = [
  'Omzet dan profit hari ini berapa?',
  'Barang apa yang stoknya menipis?',
  'Siapa yang utangnya sudah terlambat?',
  'Barang apa yang paling laku minggu ini?',
]

export default function ChatWidget() {
  const { items, tx } = useStore()
  return (
    <ChatPanel
      endpoint="/api/chat"
      getPayload={() => ({ snapshot: buildSnapshot({ items, tx }) })}
      title="Asisten LOV"
      subtitle="Tanya omzet, stok, dan utang"
      suggestions={SUGGESTIONS}
    />
  )
}
