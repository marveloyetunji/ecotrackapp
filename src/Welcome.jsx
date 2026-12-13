import { useEffect, useState } from 'react'
import { Camera, MapPin, CheckCircle2, ArrowRight, Globe, ChevronDown, Check, Recycle } from 'lucide-react'
import Logo from './Logo'
import Sheet from './Sheet'

const COUNTRIES = [
  ['NG', 'Nigeria', '+234'], ['GH', 'Ghana', '+233'], ['KE', 'Kenya', '+254'], ['ZA', 'South Africa', '+27'],
  ['CM', 'Cameroon', '+237'], ['BJ', 'Benin', '+229'], ['TG', 'Togo', '+228'], ['NE', 'Niger', '+227'],
  ['SN', 'Senegal', '+221'], ['CI', 'Côte d’Ivoire', '+225'], ['UG', 'Uganda', '+256'], ['TZ', 'Tanzania', '+255'],
  ['EG', 'Egypt', '+20'], ['GB', 'United Kingdom', '+44'], ['US', 'United States', '+1'], ['CA', 'Canada', '+1'],
  ['IE', 'Ireland', '+353'], ['DE', 'Germany', '+49'], ['FR', 'France', '+33'], ['IN', 'India', '+91'],
  ['AE', 'United Arab Emirates', '+971'], ['SA', 'Saudi Arabia', '+966'], ['CN', 'China', '+86'],
]

const PILLARS = [
  [Camera, 'Report', 'Identify waste'],
  [MapPin, 'Track', 'Monitor progress'],
  [CheckCircle2, 'Resolve', 'Verify collection'],
]

const LEAF = 'M6.05 8.05c-2.73 2.73-2.73 7.15-.02 9.88 1.47-3.4 4.09-6.24 7.36-7.93-2.77 2.34-4.71 5.61-5.39 9.32 2.6 1.23 5.8.78 7.95-1.37C19.88 15.87 20 4 20 4S8.78 3.88 6.05 8.05z'

// Stylised city scene, drawn in code. Used until /welcome-hero.jpg exists.
function Scene() {
  return (
    <svg viewBox="0 0 420 520" preserveAspectRatio="xMaxYMax slice"
      className="absolute inset-0 w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="wSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3E8A93" />
          <stop offset=".55" stopColor="#8BBFC4" />
          <stop offset="1" stopColor="#D5E8E2" />
        </linearGradient>
        <linearGradient id="wMist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E3F1EC" stopOpacity="0" />
          <stop offset="1" stopColor="#E3F1EC" stopOpacity=".7" />
        </linearGradient>
        <linearGradient id="wRibbon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#35C468" />
          <stop offset="1" stopColor="#0F6B3A" />
        </linearGradient>
        <pattern id="wWin" width="7" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 .5H7M.5 0V9" stroke="#fff" strokeOpacity=".16" strokeWidth=".8" />
        </pattern>
      </defs>

      <rect width="420" height="520" fill="url(#wSky)" />

      <g fill="#9DBCC6" opacity=".7">
        <rect x="236" y="262" width="30" height="210" />
        <rect x="334" y="300" width="26" height="170" />
      </g>

      {[[268, 218, 46, 254, '#5E86A0'], [322, 262, 38, 210, '#6D93AA'], [366, 234, 60, 238, '#4F7690'], [214, 318, 40, 154, '#7B9DB2']].map(([x, y, w, h, c]) => (
        <g key={x}>
          <rect x={x} y={y} width={w} height={h} fill={c} />
          <rect x={x} y={y} width={w} height={h} fill="url(#wWin)" />
          <rect x={x} y={y} width={Math.round(w * 0.22)} height={h} fill="#fff" opacity=".1" />
        </g>
      ))}

      <rect y="340" width="420" height="140" fill="url(#wMist)" />

      <g>
        <ellipse cx="392" cy="34" rx="54" ry="30" fill="#4BB36B" transform="rotate(-18 392 34)" />
        <ellipse cx="352" cy="74" rx="46" ry="24" fill="#2F9150" transform="rotate(16 352 74)" />
        <ellipse cx="410" cy="104" rx="42" ry="26" fill="#3FA861" transform="rotate(-8 410 104)" />
        <ellipse cx="318" cy="22" rx="30" ry="14" fill="#2A8A4B" transform="rotate(24 318 22)" />
      </g>

      <g>
        <circle cx="190" cy="426" r="34" fill="#2D7F4B" />
        <circle cx="228" cy="432" r="30" fill="#36935A" />
        <circle cx="300" cy="428" r="32" fill="#2F8650" />
        <circle cx="344" cy="434" r="34" fill="#3A9A5E" />
        <circle cx="394" cy="424" r="36" fill="#2D7F4B" />
      </g>

      <path d="M92 520C150 480 232 468 336 462L346 472C252 482 186 500 156 520Z" fill="#DAD8C9" opacity=".9" />
      <ellipse cx="236" cy="488" rx="270" ry="30" fill="#2A8A4B" />
      <circle cx="326" cy="492" r="26" fill="#34A060" />
      <circle cx="376" cy="496" r="30" fill="#2A8A4B" />

      <path d="M0 438C62 468 126 500 196 520H0Z" fill="url(#wRibbon)" />
      <path d="M0 434C64 464 128 498 200 520" fill="none" stroke="#6FE79A" strokeOpacity=".75" strokeWidth="2" />
    </svg>
  )
}

export default function Welcome({ onStart, onLogin }) {
  const [country, setCountry] = useState(() => {
    try { return localStorage.getItem('ecotrack-country') || 'NG' } catch (e) { return 'NG' }
  })
  const [pick, setPick] = useState(false)
  const [photo, setPhoto] = useState(false)

  useEffect(() => {
    const m = document.querySelector('meta[name="theme-color"]')
    const prev = m && m.content
    if (m) m.content = '#0B3D2E'
    return () => { if (m && prev) m.content = prev }
  }, [])

  const choose = (code) => {
    setCountry(code)
    try { localStorage.setItem('ecotrack-country', code) } catch (e) {}
    setPick(false)
  }

  return (
    <div className="bg-forest">
      <div className="max-w-md mx-auto min-h-[100dvh] flex flex-col" style={{ background: '#F7FBF8' }}>

        <section aria-label="Welcome" className="relative flex-1 overflow-hidden bg-forest pb-16" style={{ minHeight: 330 }}>
          <img src="/welcome-hero.jpg" alt="" onLoad={() => setPhoto(true)}
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: photo ? 1 : 0, objectPosition: '72% center' }} />
          {!photo && <Scene />}

          {!photo && (
            <div className="absolute" style={{ right: -12, bottom: 0, width: 86, height: 150 }} aria-hidden="true">
              <div className="absolute inset-x-0 top-0 h-5 rounded-t-xl" style={{ background: '#2E3640' }} />
              <div className="absolute inset-x-1 top-4 bottom-0 rounded-t-md flex items-center justify-center"
                style={{ background: 'linear-gradient(90deg, #59626E, #3F4752)' }}>
                <Recycle size={42} color="#fff" strokeWidth={1.6} className="opacity-90" />
              </div>
            </div>
          )}

          <div className="absolute inset-0" aria-hidden="true"
            style={{ background: 'linear-gradient(90deg, rgba(9,58,41,.97) 0%, rgba(9,58,41,.9) 36%, rgba(9,58,41,.45) 66%, rgba(9,58,41,.05) 100%)' }} />
          <div className="absolute inset-x-0 top-0 h-40" aria-hidden="true"
            style={{ background: 'linear-gradient(180deg, rgba(8,52,37,.85), rgba(8,52,37,0))' }} />

          <div className="relative z-10 flex items-start justify-between px-[5%] text-white"
            style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 14px)' }}>
            <div className="flex items-center gap-3">
              <Logo size={50} />
              <div className="leading-tight">
                <p className="font-display font-extrabold text-[25px] tracking-tight">
                  Eco<span style={{ color: '#6EE7A0' }}>Track</span>
                </p>
                <p className="text-[11.5px] text-white/80 mt-0.5">Cleaner • Greener • Healthier</p>
              </div>
            </div>
            <button type="button" onClick={() => setPick(true)} aria-label={`Country ${country}. Change country`}
              className="min-h-[44px] flex items-center -mt-1">
              <span className="flex items-center gap-1.5 rounded-full px-3 h-[34px] text-[14px] font-bold text-white"
                style={{ background: 'rgba(7,62,42,.72)', border: '1.5px solid #3FAE6A' }}>
                <Globe size={16} /> {country} <ChevronDown size={15} />
              </span>
            </button>
          </div>

          <div className="relative z-10 px-[5%] text-white" style={{ marginTop: 'clamp(14px, 5dvh, 46px)' }}>
            <h1 className="font-display font-extrabold text-[38px]"
              style={{ fontSize: 'min(10.4vw, 5.6dvh, 46px)', lineHeight: 1.02, letterSpacing: '-0.015em' }}>
              A Cleaner<br />Tomorrow<br />
              <span style={{ background: 'linear-gradient(90deg, #5EE08F, #B5F8C4)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
                Starts Here.
              </span>
            </h1>
            <svg viewBox="0 0 300 14" className="mt-2.5 block" style={{ width: '40%', maxWidth: 170 }} aria-hidden="true">
              <path d="M0 8C80 0 200 0 300 6 200 5 80 7 0 13Z" fill="#6FE79A" />
            </svg>
            <p className="mt-3 text-[14px]" style={{ fontSize: 'clamp(13.5px, 4.1vw, 16px)', lineHeight: 1.38, maxWidth: '64%' }}>
              Report waste hotspots, track collection progress, and help build cleaner, healthier communities.
            </p>
          </div>
        </section>

        <div className="relative z-10 -mt-12 px-[5%]">
          <div className="grid grid-cols-3 rounded-[22px] bg-white/95 border border-white"
            style={{ boxShadow: '0 10px 28px rgba(11,61,46,.16)' }}>
            {PILLARS.map(([Icon, title, sub], i) => (
              <div key={title} className="relative px-1 py-3.5 text-center">
                <span className="mx-auto flex items-center justify-center w-11 h-11 rounded-[14px]"
                  style={{ background: '#DDF3E5', color: '#118542' }}>
                  <Icon size={24} />
                </span>
                <p className="font-display font-extrabold text-[16px] text-ink mt-2 leading-none">{title}</p>
                <p className="text-[11.5px] mt-1 leading-tight" style={{ color: '#55665D' }}>{sub}</p>
                {i < 2 && <span className="absolute right-0 w-px" style={{ top: '16%', bottom: '16%', background: '#D6E2DA' }} aria-hidden="true" />}
              </div>
            ))}
          </div>
        </div>

        <div className="px-[5%] pt-5 space-y-3.5">
          <button type="button" onClick={onStart} className="btn btn-pill btn-block"
            style={{ background: '#0B6B34', color: '#fff', minHeight: 54, fontSize: 18, boxShadow: '0 6px 14px rgba(11,107,52,.28)' }}>
            Get Started <ArrowRight size={20} />
          </button>
          <button type="button" onClick={onLogin} className="btn btn-pill btn-block"
            style={{ background: '#fff', color: '#0B6B34', border: '2px solid #0B6B34', minHeight: 52, fontSize: 18 }}>
            Log In <ArrowRight size={20} />
          </button>
        </div>

        <footer className="relative mt-auto pt-7 text-center overflow-hidden"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 14px)' }}>
          <svg viewBox="0 0 420 90" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 w-full h-full" aria-hidden="true">
            <path d="M0 26C70 6 150 2 230 16S360 40 420 20V90H0Z" fill="#E4F3E9" />
          </svg>
          <div className="relative flex items-center gap-3 px-[8%]">
            <span className="flex-1 h-px" style={{ background: '#B9D6C4' }} />
            <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d={LEAF} fill="#0F6B3A" /></svg>
            <span className="flex-1 h-px" style={{ background: '#B9D6C4' }} />
          </div>
          <p className="relative mt-2 text-[11px] font-medium uppercase" style={{ letterSpacing: '0.22em', color: '#4D6358' }}>
            Technology for cleaner communities
          </p>
        </footer>
      </div>

      {pick && (
        <Sheet title="Your country" onClose={() => setPick(false)}>
          <p className="text-sm text-muted mb-2">Sets the country code on your phone number when you sign up.</p>
          <ul className="divide-y divide-line pb-2">
            {COUNTRIES.map(([code, name, dial]) => (
              <li key={code}>
                <button type="button" onClick={() => choose(code)} aria-pressed={code === country}
                  className="w-full min-h-[52px] flex items-center gap-3 text-left">
                  <span className="w-9 text-sm font-bold text-green-800">{code}</span>
                  <span className="flex-1 text-sm text-ink">{name}</span>
                  <span className="text-sm text-muted num">{dial}</span>
                  {code === country && <Check size={18} className="text-green-700" />}
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </div>
  )
}
