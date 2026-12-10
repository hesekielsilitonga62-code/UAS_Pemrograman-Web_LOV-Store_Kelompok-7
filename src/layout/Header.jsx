import { useRef } from 'react'
import Icon from '../ui/Icon'
import { useNav } from '../../context/NavContext'
import { longDate } from '../../lib/format'

const TITLES = {
  dash: 'Halo, Admin',
  pos: 'Kasir',
  trx: 'Transaksi',
  utang: 'Utang',
  stok: (<>Stok <span>& harga</span></>),
}
const PLACEHOLDER = { trx: 'Cari barang atau nama pelanggan', utang: 'Cari nama pelanggan' }

export default function Header({ theme, onToggleTheme }) {
  const { view, query, setQuery } = useNav()
  const input = useRef(null)

  return (
    <header>
      <h1 id="ttl">
        {TITLES[view]}
        <small>{longDate()}</small>
      </h1>
      {view !== 'dash' && (
        <label className="sf" id="sf">
          <Icon name="search" size={16} />
          <input ref={input} id="q" placeholder={PLACEHOLDER[view] || 'Cari barang'} aria-label="Cari" autoComplete="off" spellCheck="false" enterKeyHint="search"
            value={query} onChange={(e) => setQuery(e.target.value)} />
          <button type="button" className="clr" id="clr" hidden={!query} aria-label="Hapus pencarian" onClick={() => { setQuery(''); input.current?.focus() }}>
            <Icon name="x" size={16} />
          </button>
        </label>
      )}
      <button type="button" className="sq" id="th" aria-label={theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'} onClick={onToggleTheme}>
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} />
      </button>
    </header>
  )
}
