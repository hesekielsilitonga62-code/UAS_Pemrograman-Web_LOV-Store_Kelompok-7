import { useEffect, useState } from 'react'
import ItemThumb from '../ui/ItemThumb'
import RpInput from '../ui/RpInput'
import { useStore } from '../../context/StoreContext'
import { useToast } from '../../hooks/useToast'
import { shrinkImage } from '../../lib/image'
import { rp } from '../../lib/format'

export default function StockRow({ item, editing, onEdit, onClose }) {
  const { updateItem, archiveItem } = useStore()
  const toast = useToast()
  const [draft, setDraft] = useState(null)
  const [confirmDel, setConfirmDel] = useState(false)

  useEffect(() => {
    if (!editing) {
      setDraft(null)
      setConfirmDel(false)
    }
  }, [editing])

  const d = draft || { price: String(item.price), cost: String(item.cost), plus: '' }
  const set = (patch) => setDraft({ ...d, ...patch })
  const low = !item.svc && item.stock <= 5

  const save = async () => {
    const price = Number(d.price), cost = Number(d.cost)
    if (d.price === '' || d.cost === '' || !Number.isInteger(price) || !Number.isInteger(cost) || price < 1 || cost < 0)
      return toast('Harga jual: angka bulat minimal 1. Modal: angka bulat minimal 0')
    const plusRaw = d.plus.trim()
    const plus = plusRaw === '' ? 0 : Number(plusRaw)
    if (plusRaw !== '' && (!Number.isInteger(plus) || plus < 1)) return toast('Tambah stok: angka bulat minimal 1')
    if (await updateItem(item.id, { price, cost, plus })) {
      toast(cost > price ? 'Tersimpan, tapi modal lebih besar dari harga jual (rugi)' : plus ? `Perubahan tersimpan, stok +${plus}` : 'Perubahan tersimpan. Riwayat lama tidak berubah')
      onClose()
    }
  }

  const pickPhoto = async (e) => {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      if (await updateItem(item.id, { img: await shrinkImage(file, 480, 0.8) })) toast('Foto barang tersimpan')
    } catch (err) {
      toast(err.message)
    }
  }

  const remove = async () => {
    if (!confirmDel) return setConfirmDel(true)
    if (await archiveItem(item.id)) {
      toast(`${item.name} dihapus dari daftar. Riwayat transaksi tetap aman`)
      onClose()
    }
  }

  const canPhoto = editing && !item.svc
  return (
    <tr className={editing ? 'editing' : ''} data-id={item.id}>
      <td>
        <div className="nm">
          {canPhoto ? (
            <label className="th" style={{ cursor: 'pointer' }} title={item.img ? 'Ganti foto' : 'Tambah foto'}>
              <ItemThumb item={item} />
              <input type="file" accept="image/*" hidden onChange={pickPhoto} />
            </label>
          ) : (
            <span className="th"><ItemThumb item={item} /></span>
          )}
          <span>{item.name}<br /><span className="mut">{item.cat}{canPhoto ? ' · klik foto untuk mengganti' : ''}</span></span>
        </div>
      </td>
      <td data-l="Harga jual">
        {editing ? <RpInput value={d.price} onChange={(v) => set({ price: v })} aria-label={`Harga jual ${item.name}`} /> : <span className="v">{rp(item.price)}</span>}
      </td>
      <td data-l="Modal">
        {editing ? <RpInput value={d.cost} onChange={(v) => set({ cost: v })} aria-label={`Modal ${item.name}`} /> : <span className="v">{rp(item.cost)}</span>}
      </td>
      <td data-l="Stok">
        {item.svc ? '-' : (
          <>
            <b className={low ? 'bad' : ''}>{item.stock}</b>
            {editing ? (
              <> <input type="number" min="1" className="s" placeholder="+ stok" aria-label={`Tambah stok ${item.name}`} value={d.plus} onChange={(e) => set({ plus: e.target.value })} /></>
            ) : low ? (<> <span className="chip2 warn">Menipis</span></>) : null}
          </>
        )}
      </td>
      <td className="act">
        {editing ? (
          <>
            <button type="button" className="btn sm" onClick={save}>Simpan</button>
            <button type="button" className="btn g sm" onClick={onClose}>Batal</button>
            {!item.svc && <button type="button" className={'btn g sm' + (confirmDel ? ' pk' : '')} onClick={remove}>{confirmDel ? 'Yakin hapus?' : 'Hapus'}</button>}
          </>
        ) : (
          <button type="button" className="btn g sm" onClick={() => onEdit(item.id)}>Edit</button>
        )}
      </td>
    </tr>
  )
}
