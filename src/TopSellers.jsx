export default function TopSellers({ data }) {
  return (
    <section className="card o9">
      <h3>Paling laku<small>{data.label}</small></h3>
      <div>
        {data.top.length ? (
          data.top.map(([name, qty]) => (
            <div className="row" key={name}>
              <span>{name}</span>
              <b>{qty}</b>
            </div>
          ))
        ) : (
          <p className="empty">Belum ada yang terjual pada periode ini.</p>
        )}
      </div>
    </section>
  )
}
