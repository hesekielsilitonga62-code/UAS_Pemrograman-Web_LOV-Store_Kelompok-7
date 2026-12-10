import { dateLabel } from '../../lib/format'

export default function DateLabel({ ms }) {
  const { label, time } = dateLabel(ms)
  return (
    <>
      <b className="dt">{label}</b> <span className="mut">{time}</span>
    </>
  )
}
