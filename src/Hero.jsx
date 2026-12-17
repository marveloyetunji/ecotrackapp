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

function Art({ kind }) {
  return (
    <svg viewBox="0 0 400 220" preserveAspectRatio="xMaxYMax slice"
      className="absolute inset-0 w-full h-full" aria-hidden="true">
      {kind === 'city' && (
        <>
          <g fill="#1B6A3F">
            <rect x="238" y="118" width="26" height="102" rx="2" />
            <rect x="268" y="88" width="30" height="132" rx="2" />
            <rect x="302" y="130" width="24" height="90" rx="2" />
            <rect x="330" y="104" width="32" height="116" rx="2" />
            <rect x="366" y="138" width="40" height="82" rx="2" />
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
        </>
      )}
      {kind === 'grid' && (
        <>
          <g stroke="#fff" strokeOpacity=".08" strokeWidth="1.2">
            <path d="M230 220L400 40" /><path d="M270 220L400 84" /><path d="M310 220L400 128" />
          </g>
          <Pin x={300} y={52} s={1.2} />
          <Pin x={348} y={112} s={1} fill="#4ADE80" leaf="#14532D" />
        </>
      )}
    </svg>
  )
}

// kind="plain" is a solid green block with no drawing
export default function Hero({ kind = 'city', bleed = false, pad = 'pb-14', children }) {
  const plain = kind === 'plain'
  return (
    <div className={`bg-forest ${plain ? '' : 'hero-contours'} text-white relative overflow-hidden ${bleed ? '-mx-4 -mt-4' : ''} ${pad}`}>
      {!plain && <Art kind={kind} />}
      <div className="relative px-5 pt-4 max-w-md lg:max-w-3xl mx-auto">{children}</div>
    </div>
  )
}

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

// Three white cards that overlap a hero. variant: center (collector), split (resident), left (admin)
export function HeroStats({ items, variant = 'center', overlap = true }) {
  return (
    <div className={`relative z-10 ${overlap ? '-mt-11' : ''} grid gap-2.5`}
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map(({ icon: Icon, label, value, sub, tone, color, onClick }) => {
        const amber = tone === 'amber'
        const base = `rounded-2xl border lift ${amber ? 'bg-amber-50 border-amber-300' : 'bg-white border-line'}`
        let inner
        if (variant === 'split') {
          inner = (
            <div className="p-3 text-left">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[14px] text-ink">{label}</span>
                <Icon size={20} style={{ color: color || '#14532D' }} />
              </div>
              <p className="font-display text-[28px] font-extrabold text-ink num leading-none mt-2">{value}</p>
              <p className="text-[12px] mt-1.5 min-h-[16px]" style={{ color: '#1B7F47' }}>{sub}</p>
            </div>
          )
        } else if (variant === 'left') {
          inner = (
            <div className="p-3 text-left">
              <span className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: amber ? '#FDE7B8' : '#EEF2EF', color: color || '#14532D' }}>
                <Icon size={20} />
              </span>
              <p className="text-[13px] mt-2 leading-tight" style={{ color: amber ? '#8A5A00' : '#3F4F46' }}>{label}</p>
              <p className="font-display text-[28px] font-extrabold num leading-none mt-1" style={{ color: amber ? '#8A5A00' : '#13231C' }}>{value}</p>
              <p className="text-[12px] font-semibold mt-1 min-h-[16px] leading-tight" style={{ color: '#1B7F47' }}>{sub}</p>
            </div>
          )
        } else {
          inner = (
            <div className="py-3 px-1 text-center">
              <Icon size={26} className="mx-auto" style={{ color: color || '#14532D' }} />
              <p className="font-display text-[26px] font-extrabold text-ink num leading-none mt-1.5">{value}</p>
              <p className="text-[13px] text-ink mt-1 leading-tight">{label}</p>
              <p className="text-[12px] text-muted leading-tight min-h-[15px]">{sub}</p>
            </div>
          )
        }
        return onClick
          ? <button key={label} type="button" onClick={onClick} className={`card-press block w-full ${base}`}>{inner}</button>
          : <div key={label} className={base}>{inner}</div>
      })}
    </div>
  )
}
