import 'dotenv/config'
import express from 'express'

const PORT = Number(process.env.CHAT_PORT) || 3001

const SYSTEM = [
  'Kamu asisten admin untuk LOV Store, toko aksesori, mainan, jajanan, dan jasa photobooth.',
  'Jawab dalam bahasa Indonesia yang singkat dan jelas, teks biasa tanpa markdown dan tanpa tanda bintang.',
  'Gunakan hanya angka dari DATA TOKO. Jangan menebak atau mengarang angka. Jika datanya tidak ada, katakan tidak tahu.',
  'Tulis uang dalam format Rp10.000.',
  'Kamu hanya membaca data. Kamu tidak bisa mengubah stok, harga, atau transaksi. Untuk perubahan, arahkan admin ke menu Kasir, Stok, atau Utang.',
  'Tolak dengan sopan pertanyaan di luar urusan toko.',
].join('\n')

const app = express()
app.use(express.json({ limit: '1mb' }))

app.post('/api/chat', async (req, res) => {
  const key = process.env.GEMINI_API_KEY
  if (!key) return res.status(500).json({ error: 'GEMINI_API_KEY belum diisi di file .env' })

  const { messages, snapshot } = req.body || {}
  const history = Array.isArray(messages)
    ? messages
        .filter((m) => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
        .slice(-12)
        .map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content.slice(0, 2000) }] }))
    : []
  while (history.length && history[0].role === 'model') history.shift()
  if (!history.length || history[history.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Pesan tidak valid' })
  }

  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash'
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM + '\n\nDATA TOKO (JSON):\n' + JSON.stringify(snapshot ?? {}) }] },
        contents: history,
        generationConfig: { maxOutputTokens: 2048, temperature: 0.3 },
      }),
    })
    const data = await r.json().catch(() => ({}))
    if (!r.ok) {
      console.error('Gemini', r.status, data?.error?.message || '')
      const error = r.status === 429 ? 'Chatbot sedang ramai. Coba lagi sebentar.' : 'Chatbot sedang bermasalah. Coba lagi sebentar.'
      return res.status(502).json({ error })
    }
    const parts = data.candidates?.[0]?.content?.parts || []
    const reply = parts.filter((p) => !p.thought).map((p) => p.text || '').join('').trim()
    res.json({ reply: reply || 'Maaf, belum ada jawaban. Coba tanya dengan cara lain.' })
  } catch (e) {
    console.error('Gemini', e.message)
    res.status(502).json({ error: 'Chatbot sedang bermasalah. Coba lagi sebentar.' })
  }
})

app.listen(PORT, () => console.log('API chat berjalan di http://localhost:' + PORT))
