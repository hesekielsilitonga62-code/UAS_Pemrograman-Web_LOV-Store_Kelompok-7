import { useStore } from '../../context/StoreContext'
import { useToast } from '../../hooks/useToast'
import { shrinkImage } from '../../lib/image'
import Icon from '../ui/Icon'

export default function QrisPanel() {
  const { qris, setQris } = useStore()
  const toast = useToast()

  const upload = async (e) => {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      const url = await shrinkImage(file, 800, 0.9)
      if (await setQris(url)) toast('Foto QRIS tersimpan')
    } catch (err) {
      toast(err.message)
    }
  }

  return (
    <>
      <div className="qr">
        {qris ? (
          <img src={qris} alt="QRIS toko" />
        ) : (
          <label className="qrup">
            <Icon name="plus" size={24} />
            <span>Unggah foto QRIS</span>
            <input type="file" accept="image/*" hidden onChange={upload} />
          </label>
        )}
      </div>
      {qris && (
        <label className="lnk">
          Ganti foto QRIS
          <input type="file" accept="image/*" hidden onChange={upload} />
        </label>
      )}
      <p className="mut">Minta pembeli scan, lalu tekan tombol di bawah setelah notifikasi pembayaran masuk.</p>
    </>
  )
}
