import { useEffect } from 'react'
import { Camera, MapPin, CheckCircle2, ArrowRight, Leaf } from 'lucide-react'
import Logo from './Logo'

const PILLARS = [
  [Camera, 'Report', 'Photo and place'],
  [MapPin, 'Track', 'Follow each step'],
  [CheckCircle2, 'Resolve', 'Proof of collection'],
]

export default function Welcome({ onStart, onLogin }) {
  useEffect(() => {
    const m = document.querySelector('meta[name="theme-color"]')
    const prev = m && m.content
    if (m) m.content = '#0B3D2E'
    return () => { if (m && prev) m.content = prev }
  }, [])

  return (
    <div className="min-h-[100dvh] flex flex-col bg-forest">
      <div className="relative bg-forest hero-contours text-white overflow-hidden"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 18px)' }}>
        <svg viewBox="0 0 400 340" preserveAspectRatio="xMaxYMax slice"
          className="absolute inset-0 w-full h-full" aria-hidden="true">
          <g fill="#14543F">
            <rect x="210" y="190" width="30" height="150" rx="2" />
            <rect x="244" y="150" width="36" height="190" rx="2" />
            <rect x="284" y="200" width="28" height="140" rx="2" />
            <rect x="316" y="170" width="38" height="170" rx="2" />
            <rect x="358" y="210" width="42" height="130" rx="2" />
          </g>
          <g fill="#1B6A4D">
            <circle cx="196" cy="300" r="18" /><circle cx="222" cy="308" r="15" />
            <circle cx="344" cy="306" r="16" /><circle cx="382" cy="312" r="14" />
          </g>
          <path d="M0 330V292C60 276 120 296 200 288 280 280 340 296 400 284V340H0Z" fill="#0F4A37" />
          <ellipse className="ripple" cx="318" cy="158" rx="12" ry="3.6" fill="none" stroke="#4ADE80" strokeWidth="1.6" />
          <ellipse className="ripple r2" cx="318" cy="158" rx="12" ry="3.6" fill="none" stroke="#4ADE80" strokeWidth="1.6" />
          <ellipse cx="318" cy="158" rx="5" ry="1.8" fill="#4ADE80" />
          <g transform="translate(294 114) scale(1.5)">
            <path d="M16 5.5c-4.7 0-8.5 3.6-8.5 8.2 0 5.6 8.5 12.8 8.5 12.8s8.5-7.2 8.5-12.8c0-4.6-3.8-8.2-8.5-8.2z" fill="#fff" />
            <path d="M12 15c0-2.8 2.2-4 5-4 0 3.1-1.3 5.2-4 5.5z" fill="#118542" />
          </g>
        </svg>

        <div className="relative px-6 pb-16">
          <div className="flex items-center gap-2">
            <Logo size={30} />
            <span className="font-display font-extrabold text-lg tracking-tight">EcoTrack</span>
          </div>
          <h1 className="font-display text-[34px] leading-[1.08] font-extrabold mt-8">
            Report waste.<br /><span style={{ color: '#6EE7A0' }}>Watch it cleared.</span>
          </h1>
          <p className="text-sm text-white/80 mt-3 max-w-[16.5rem]">
            Send a photo and the exact spot, then follow your report until a collector clears it.
          </p>
        </div>
      </div>

      <div className="flex-1 bg-page -mt-8 rounded-t-[28px] relative z-10 px-6 pt-6"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)' }}>
        <div className="max-w-sm mx-auto">
          <div className="grid grid-cols-3 divide-x divide-line text-center">
            {PILLARS.map(([Icon, title, sub]) => (
              <div key={title} className="px-1">
                <span className="tile-icon mx-auto"><Icon size={18} /></span>
                <p className="font-display font-bold text-ink mt-1.5">{title}</p>
                <p className="text-[11px] text-muted leading-tight">{sub}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-3">
            <button type="button" onClick={onStart} className="btn btn-pill btn-primary btn-block">
              Get started <ArrowRight size={18} />
            </button>
            <button type="button" onClick={onLogin} className="btn btn-pill btn-outline btn-block">
              Log in <ArrowRight size={18} />
            </button>
          </div>

          <p className="flex items-center justify-center gap-1.5 text-xs text-muted mt-6">
            <Leaf size={14} className="text-green-700" /> Cleaner neighbourhoods, one report at a time.
          </p>
        </div>
      </div>
    </div>
  )
}
