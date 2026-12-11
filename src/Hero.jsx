const PIN = 'M16 5.5c-4.7 0-8.5 3.6-8.5 8.2 0 5.6 8.5 12.8 8.5 12.8s8.5-7.2 8.5-12.8c0-4.6-3.8-8.2-8.5-8.2z'
const LEAF = 'M12 15c0-2.8 2.2-4 5-4 0 3.1-1.3 5.2-4 5.5z'

export const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

function Pin({ x, y, s = 1, fill = '#fff', leaf = '#118542', o = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <path d={PIN} fill={fill} />
      <path d={LEAF} fill={leaf} />
    </g>
  )
}

// One scene per role, drawn in code so it stays sharp and light
function Art({ kind }) {
  return (
    <svg viewBox="0 0 400 220" preserveAspectRatio="xMaxYMax slice"
      className="absolute inset-0 w-full h-full" aria-hidden="true">
      {kind === 'city' && (
        <>
          <g fill="#14543F">
            <rect x="238" y="118" width="26" height="102" rx="2" />
            <rect x="268" y="88" width="30" height="132" rx="2" />
            <rect x="302" y="130" width="24" height="90" rx="2" />
            <rect x="330" y="104" width="32" height="116" rx="2" />
            <rect x="366" y="138" width="40" height="82" rx="2" />
          </g>
          <g fill="#1B6A4D">
            <circle cx="226" cy="198" r="15" /><circle cx="248" cy="206" r="13" />
            <circle cx="346" cy="202" r="14" /><circle cx="380" cy="206" r="12" />
          </g>
          <Pin x={286} y={34} s={1.5} />
        </>
      )}
      {kind === 'route' && (
        <>
          <path d="M190 206C236 196 252 150 292 140S352 104 372 78" fill="none" stroke="#4ADE80"
            strokeOpacity=".55" strokeWidth="2.5" strokeDasharray="2 8" strokeLinecap="round" />
          <circle cx="190" cy="206" r="6" fill="#4ADE80" />
          <Pin x={356} y={40} s={1.5} />
          <Pin x={262} y={112} s={0.9} o={0.5} />
        </>
      )}
      {kind === 'grid' && (
        <>
          <g stroke="#fff" strokeOpacity=".08" strokeWidth="1.2">
            <path d="M230 220L400 40" /><path d="M270 220L400 84" /><path d="M310 220L400 128" />
            <path d="M250 60L400 120" /><path d="M230 120L400 176" />
          </g>
          <Pin x={300} y={52} s={1.2} />
          <Pin x={348} y={112} s={1} fill="#4ADE80" leaf="#0B3D2E" />
          <Pin x={262} y={126} s={0.9} o={0.6} />
        </>
      )}
    </svg>
  )
}

export default function Hero({ kind = 'city', bleed = false, pad = 'pb-14', children }) {
  return (
    <div className={`bg-forest hero-contours text-white relative overflow-hidden ${bleed ? '-mx-4 -mt-4' : ''} ${pad}`}>
      <Art kind={kind} />
      <div className="relative px-5 pt-4 max-w-md lg:max-w-3xl mx-auto">{children}</div>
    </div>
  )
}

// White icon tiles that overlap the bottom edge of a hero
export function StatRow({ items }) {
  return (
    <div className="relative z-10 -mt-9 grid gap-2.5"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map(({ icon: Icon, label, value, onClick }) => {
        const inner = (
          <>
            <span className="tile-icon mx-auto"><Icon size={18} /></span>
            <p className="font-display text-xl font-extrabold text-ink num mt-1.5 leading-none">{value}</p>
            <p className="text-[11px] text-muted mt-1 leading-tight">{label}</p>
          </>
        )
        const cls = 'bg-white border border-line rounded-2xl py-3 px-1 text-center lift'
        return onClick
          ? <button key={label} type="button" onClick={onClick} className={`card-press ${cls}`}>{inner}</button>
          : <div key={label} className={cls}>{inner}</div>
      })}
    </div>
  )
}
