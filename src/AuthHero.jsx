import { ArrowLeft } from 'lucide-react'
import Logo from './Logo'

// Contour lines fade out before the text; the sonar sits on the ground under the pin tip.
const BLOB = 'M40 -107C94 -89 124 -17 96 43C68 103 -14 127 -76 97C-138 67 -140 -1 -102 -43C-64 -85 -14 -125 40 -107Z'
const RINGS = [[1.05, 0], [0.86, 7], [0.68, -5], [0.5, 9], [0.34, -7]]
const PIN = 'M16 5.5c-4.7 0-8.5 3.6-8.5 8.2 0 5.6 8.5 12.8 8.5 12.8s8.5-7.2 8.5-12.8c0-4.6-3.8-8.2-8.5-8.2z'
const CX = 334
const CY = 172
const FADE = 'linear-gradient(to right, transparent 30%, #000 66%)'

export default function AuthHero({ title, text, onBack, tone = 'white', logoDark = false }) {
  const pin = tone === 'mint' ? '#CFE9D8' : '#FFFFFF'
  return (
    <div className="bg-forest text-white relative overflow-hidden"
      style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 14px)' }}>
      <svg viewBox="0 0 400 260" preserveAspectRatio="xMaxYMid slice" className="absolute inset-0 w-full h-full"
        style={{ WebkitMaskImage: FADE, maskImage: FADE }} aria-hidden="true">
        {RINGS.map(([s, r], i) => (
          <path key={i} d={BLOB} fill="none" stroke="#fff" strokeOpacity={0.08 + i * 0.012} strokeWidth="1.3"
            transform={`translate(${CX} ${CY}) rotate(${r}) scale(${s})`} />
        ))}
        <ellipse className="ripple" cx={CX} cy={CY} rx="14" ry="4.2" fill="none" stroke="#4ADE80" strokeWidth="1.6" />
        <ellipse className="ripple r2" cx={CX} cy={CY} rx="14" ry="4.2" fill="none" stroke="#4ADE80" strokeWidth="1.6" />
        <ellipse cx={CX} cy={CY} rx="24" ry="7" fill="none" stroke="#4ADE80" strokeOpacity=".55" strokeWidth="2" />
        <ellipse cx={CX} cy={CY} rx="5" ry="1.8" fill="#4ADE80" />
        <g transform={`translate(${CX - 24} ${CY - 40}) scale(1.5)`}>
          <path d={PIN} fill={pin} />
          <circle cx="16" cy="13.4" r="3.3" fill="#14532D" />
        </g>
      </svg>

      <div className="relative px-5 pb-14">
        <div className="flex items-center gap-3">
          {onBack && (
            <button type="button" onClick={onBack} aria-label="Back"
              className="w-11 h-11 -ml-1 rounded-full border border-white/30 bg-white/10 flex items-center justify-center">
              <ArrowLeft size={20} />
            </button>
          )}
          <Logo size={36} dark={logoDark} />
          <span className="font-display font-bold text-[24px] tracking-tight">EcoTrack</span>
        </div>
        <h1 className="font-display text-[29px] leading-tight font-extrabold mt-5">{title}</h1>
        {text && <p className="text-[15px] leading-snug text-white/85 mt-2 max-w-[21rem]">{text}</p>}
      </div>
    </div>
  )
}
