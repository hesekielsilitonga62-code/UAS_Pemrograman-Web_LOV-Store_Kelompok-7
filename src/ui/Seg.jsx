export default function Seg({ options, value, onChange, label, full = false, className = '' }) {
  return (
    <div className={`seg${full ? ' full' : ''} ${className}`.trim()} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.key} type="button" className={value === o.key ? 'on' : ''} onClick={() => onChange(o.key)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
