export function niceScale(top) {
  if (top <= 0) return { step: 250, n: 4 }
  const p = Math.pow(10, Math.floor(Math.log10(top)))
  for (const m of [0.1, 0.2, 0.5, 1, 2, 5, 10]) {
    const step = m * p
    const n = Math.ceil(top / step - 1e-9)
    if (n <= 5) return { step, n: Math.max(n, 2) }
  }
  return { step: 10 * p, n: 1 }
}

export function smoothPath(points) {
  let d = ''
  let prev = null
  points.forEach((pt) => {
    if (!pt) {
      prev = null
      return
    }
    const [x, y] = pt
    if (prev === null) d += `M${x.toFixed(1)} ${y.toFixed(1)}`
    else {
      const m = (prev[0] + x) / 2
      d += `C${m.toFixed(1)} ${prev[1].toFixed(1)} ${m.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`
    }
    prev = pt
  })
  return d
}
