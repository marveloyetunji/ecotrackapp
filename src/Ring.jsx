import { useEffect, useState } from 'react'

export default function Ring({ pct, size = 96, stroke = 9, children }) {
  const [p, setP] = useState(0)
  useEffect(() => {
    const id = requestAnimationFrame(() => setP(pct))
    return () => cancelAnimationFrame(id)
  }, [pct])
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r

  return (
    <div className="relative shrink-0 flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 absolute inset-0" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E1ECE4" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#118542" strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p / 100)}
          style={{ transition: 'stroke-dashoffset .8s ease' }} />
      </svg>
      <div className="relative flex flex-col items-center leading-tight">{children}</div>
    </div>
  )
}
