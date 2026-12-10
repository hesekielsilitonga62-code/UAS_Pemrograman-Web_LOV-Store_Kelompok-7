import { useState } from 'react'
import Icon from '../ui/Icon'
import RpInput from '../ui/RpInput'
import { useStore } from '../../context/StoreContext'
import { useToast } from '../../hooks/useToast'
import { ADDABLE_CATEGORIES } from '../../lib/constants'
import { shrinkImage } from '../../lib/image'
import { cleanName } from '../../lib/payment'
import { activeItems } from '../../lib/stats'

const EMPTY = { name: '', cat: ADDABLE_CATEGORIES[0], price: '', cost: '', stock: '', img: '', err: '' }
const isInt = (s, min) => String(s).trim() !== '' && Number.isInteger(Number(s)) && Number(s) >= min

export default function AddItemForm() {
  const { items, addItem } = useStore()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [f, setF] = useState(EMPTY)
  const set = (patch) => setF((x) => ({ ...x, err: '', ...patch }))

  if (!open) return <div><button type="button" className="btn" onClick={() => setOpen(true)}>Tambah barang baru</button></div>

  const close = () => {
    setOpen(false)
    setF(EMPTY)
  }

  const pickPhoto = async (e) => {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      set({ img: await shrinkImage(file, 480, 0.8) })
    } catch (err) {
      toast(err.message)
    }
  }

  const save = async () => {
    const name = cleanName(f.name)
    const err = !name ? 'Nama barang wajib diisi.'
      : activeItems(items).some((i) => i.name.toLowerCase() === name.toLowerCase()) ? 'Nama barang itu sudah ada.'
      : !isInt(f.price, 1) ? 'Harga jual: angka bulat minimal 1.'
      : !isInt(f.cost, 0) ? 'Modal: angka bulat minimal 0.'
      : !isInt(f.stock, 0) ? 'Stok awal: angka bulat minimal 0.' : ''
    if (err) return setF((x) => ({ ...x, err }))
    if (await addItem({ name, cat: f.cat, price: Number(f.price), cost: Number(f.cost), stock: Number(f.stock), img: f.img })) {
      toast(`${name} ditambahkan`)
      setF({ ...EMPTY, cat: f.cat })
      setOpen(false)
    }
  }

  return (
    <div className="card">
      <h3>Barang baru</h3>
      <div className="addgrid">
        <div>
          <span className="flb">Foto barang (opsional)</span>
          <label className="pup">
            {f.img ? <img src={f.img} alt="Pratinjau foto barang" /> : <span className="pin"><Icon name="cam" size={24} /><span>Klik untuk memilih foto</span></span>}
            <input type="file" accept="image/*" hidden onChange={pickPhoto} />
          </label>
          {f.img && <button type="button" className="lnk2" onClick={() => set({ img: '' })}>Hapus foto</button>}
        </div>
        <div className="form">
          <div><label htmlFor="anm">Nama barang</label><input id="anm" maxLength={50} autoComplete="off" value={f.name} onChange={(e) => set({ name: e.target.value })} /></div>
          <div>
            <label htmlFor="acat">Kategori</label>
            <select id="acat" value={f.cat} onChange={(e) => set({ cat: e.target.value })}>
              {ADDABLE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div><label htmlFor="apr">Harga jual</label><RpInput id="apr" value={f.price} onChange={(v) => set({ price: v })} /></div>
          <div><label htmlFor="aco">Modal</label><RpInput id="aco" value={f.cost} onChange={(v) => set({ cost: v })} /></div>
          <div><label htmlFor="ast">Stok awal</label><input id="ast" type="number" min="0" placeholder="0" value={f.stock} onChange={(e) => set({ stock: e.target.value })} /></div>
        </div>
      </div>
      {f.err && <p className="bad" role="alert" style={{ fontSize: 12, marginTop: 16 }}>{f.err}</p>}
      <div style={{ display: 'flex', gap: 8, marginTop: 24 }}>
        <button type="button" className="btn" onClick={save}>Simpan barang</button>
        <button type="button" className="btn g" onClick={close}>Batal</button>
      </div>
    </div>
  )
}
