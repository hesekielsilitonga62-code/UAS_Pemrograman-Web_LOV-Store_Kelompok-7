import Icon from './Icon'

export function Delta({ pct }) {
  if (pct === null) return <span className="delta">Belum ada pembanding</span>
  return (
    <span className="delta">
      <Icon name={pct >= 0 ? 'up' : 'down'} size={14} />
      {Math.abs(pct)}% dari periode sebelumnya
    </span>
  )
}

export function MiniDelta({ pct }) {
  if (pct === null) return null
  if (pct === 0)
    return (
      <span className="dm" title="Dibanding periode sebelumnya">
        Sama
      </span>
    )
  return (
    <span className={'dm ' + (pct > 0 ? 'up' : 'dw')} title="Dibanding periode sebelumnya">
      <Icon name={pct > 0 ? 'up' : 'down'} size={12} />
      {Math.abs(pct)}%
    </span>
  )
}
