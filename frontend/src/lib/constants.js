export const CATEGORY_ICON = {
  Semua: 'grid',
  Rambut: 'wave',
  Perhiasan: 'gem',
  Kecantikan: 'spark',
  Fashion: 'bag',
  'Alat Tulis': 'pen',
  'Anak & Jajan': 'gift',
  Jasa: 'cam',
}

export const ADDABLE_CATEGORIES = Object.keys(CATEGORY_ICON).filter((c) => c !== 'Semua' && c !== 'Jasa')

export const CATEGORY_TINT = {
  Rambut: '#307FE233',
  Perhiasan: '#FFE26499',
  Kecantikan: '#F2A9003D',
  Fashion: '#00308724',
  'Alat Tulis': '#307FE22E',
  'Anak & Jajan': '#FFE264B3',
  Jasa: '#00308724',
}

export const PERIODS = [
  { key: '1', label: 'Hari ini' },
  { key: '7', label: '7 hari' },
  { key: 'all', label: 'Semua' },
]

export const CASH_QUICK = [10000, 20000, 50000, 100000]
export const DEBT_QUICK = [5000, 10000, 50000, 100000, 500000]
export const PHOTOBOOTH_BLOCK_MINUTES = 10
