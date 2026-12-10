import { useEffect, useRef, useState } from 'react'

export default function CountUp({ value, ms = 700 }) {
  const [n, setN] = useState(0)
  const from = useRef(0)

  useEffect(() => {
    const target = Number(value) || 0
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) { setN(target); from.current = target; return }
    const start = from.current
    const t0 = performance.now()
    let raf
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / ms)
      setN(Math.round(start + (target - start) * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
      else from.current = target
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, ms])

  return <>{n}</>
}
