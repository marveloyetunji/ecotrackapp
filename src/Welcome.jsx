import { useEffect, useState } from 'react'
import { Camera, MapPin, Truck, ShieldCheck, ArrowRight, Globe, ChevronDown, Check, Radio, User } from 'lucide-react'
import { supabase } from './supabaseClient'
import Logo from './Logo'
import Sheet from './Sheet'
import { AREA } from './config'


const COUNTRIES = [
  ['NG', 'Nigeria', '+234'], ['GH', 'Ghana', '+233'], ['KE', 'Kenya', '+254'], ['ZA', 'South Africa', '+27'],
  ['CM', 'Cameroon', '+237'], ['BJ', 'Benin', '+229'], ['TG', 'Togo', '+228'], ['NE', 'Niger', '+227'],
  ['SN', 'Senegal', '+221'], ['CI', 'Côte d’Ivoire', '+225'], ['UG', 'Uganda', '+256'], ['TZ', 'Tanzania', '+255'],
  ['EG', 'Egypt', '+20'], ['GB', 'United Kingdom', '+44'], ['US', 'United States', '+1'], ['CA', 'Canada', '+1'],
  ['IE', 'Ireland', '+353'], ['DE', 'Germany', '+49'], ['FR', 'France', '+33'], ['IN', 'India', '+91'],
  ['AE', 'United Arab Emirates', '+971'], ['SA', 'Saudi Arabia', '+966'], ['CN', 'China', '+86'],
]

const PIN = 'M16 5.5c-4.7 0-8.5 3.6-8.5 8.2 0 5.6 8.5 12.8 8.5 12.8s8.5-7.2 8.5-12.8c0-4.6-3.8-8.2-8.5-8.2z'
const FADE_L = 'linear-gradient(90deg, transparent 0%, #000 45%)'

export default function Welcome({ onStart, onLogin }) {
  const [country, setCountry] = useState(() => {
    try { return localStorage.getItem('ecotrack-country') || 'NG' } catch (e) { return 'NG' }
  })
  const [pick, setPick] = useState(false)
  const [photo, setPhoto] = useState(false)
  const [stats, setStats] = useState(null)

  useEffect(() => {
    const m = document.querySelector('meta[name="theme-color"]')
    const prev = m && m.content
    if (m) m.content = '#14532D'
    return () => { if (m && prev) m.content = prev }
  }, [])

  useEffect(() => {
    let alive = true
    supabase.rpc('public_stats').then(({ data, error }) => { if (alive && !error && data) setStats(data) })
    return () => { alive = false }
  }, [])

  const choose = (code) => {
    setCountry(code)
    try { localStorage.setItem('ecotrack-country', code) } catch (e) {}
    setPick(false)
  }

  const n = (v) => (stats && v !== undefined && v !== null ? Number(v) : null)
  const dash = (v) => (v === null ? '–' : v)
  const active = n(stats && stats.active)
  const resolved = n(stats && stats.resolved)
  const cleared = n(stats && stats.cleared_week)
  const rate = stats && Number(stats.created_week) > 0
    ? Math.round((100 * Number(stats.responded_week)) / Number(stats.created_week))
    : null

  return (
    <div className="bg-forest">
      <div className="max-w-md mx-auto min-h-[100dvh] flex flex-col" style={{ background: '#F6F8F5' }}>

        <header className="flex items-center justify-between px-5 pb-3"
          style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)', background: '#F6F8F5' }}>
          <div className="flex items-center gap-3 min-w-0">
            <Logo size={48} dark />
            <div className="min-w-0">
              <p className="font-display font-extrabold text-[26px] leading-none" style={{ color: '#14532D' }}>EcoTrack</p>
              <p className="text-[13px] mt-1 truncate" style={{ color: '#4B5B53' }}>Community Waste &amp; Recovery</p>
            </div>
          </div>
          <button type="button" onClick={() => setPick(true)} aria-label={`Country ${country}. Change country`}
            className="shrink-0 min-h-[44px] flex items-center">
            <span className="flex items-center gap-1.5 rounded-full px-3 h-[40px] text-[15px] font-bold bg-white"
              style={{ border: '1.5px solid #D6E2DA', color: '#13231C' }}>
              <Globe size={18} /> {country} <ChevronDown size={16} />
            </span>
          </button>
        </header>

        <section aria-label="Welcome" className="relative overflow-hidden bg-forest" style={{ paddingBottom: 72 }}>
          <img src="/welcome-bg.jpg" alt="" onLoad={() => setPhoto(true)} onError={() => setPhoto(false)}
            className="absolute top-0 right-0 h-full object-cover"
            style={{ width: '72%', opacity: photo ? 1 : 0, objectPosition: '55% 65%', WebkitMaskImage: FADE_L, maskImage: FADE_L }} />

          {!photo && (
            <svg viewBox="0 0 300 300" preserveAspectRatio="xMaxYMax slice"
              className="absolute right-0 bottom-0 h-[70%] w-[66%]" aria-hidden="true">
              <g fill="#1F6B3F">
                <rect x="110" y="130" width="34" height="170" rx="2" /><rect x="150" y="90" width="40" height="210" rx="2" />
                <rect x="196" y="150" width="30" height="150" rx="2" /><rect x="232" y="110" width="44" height="190" rx="2" />
              </g>
              <g fill="#2B8450"><circle cx="90" cy="274" r="26" /><circle cx="130" cy="284" r="22" /></g>
              <rect x="226" y="228" width="52" height="72" rx="6" fill="#2E3A36" />
              <rect x="222" y="220" width="60" height="12" rx="5" fill="#26302D" />
            </svg>
          )}

          <svg viewBox="0 0 220 180" className="absolute top-0 right-0 w-[58%]" aria-hidden="true"
            style={{ WebkitMaskImage: FADE_L, maskImage: FADE_L }}>
            <g stroke="#fff" strokeOpacity=".2" strokeWidth="1.2" fill="none">
              <path d="M20 0L220 120M60 0L220 96M100 0L220 72M140 0L220 48M0 40L170 180M0 90L130 180" />
            </g>
            <polyline points="120,54 150,54 150,98 190,98" stroke="#7BE7A6" strokeOpacity=".9" strokeWidth="2.2" fill="none" />
            <g transform="translate(106 22) scale(.9)"><path d={PIN} fill="#E8574A" /></g>
            <g transform="translate(136 40) scale(.8)"><path d={PIN} fill="#34A867" /></g>
            <g transform="translate(174 78) scale(.8)"><path d={PIN} fill="#34A867" /></g>
          </svg>

          <div className="relative px-5 pt-7 text-white">
            <h1 className="font-display font-extrabold" style={{ fontSize: 'min(10.6vw, 44px)', lineHeight: 1.07, letterSpacing: '-0.015em' }}>
              Track &amp; report<br />waste hotspots<br />in your<br />neighborhood.
            </h1>
            <p className="mt-4" style={{ fontSize: 'clamp(14.5px, 4.3vw, 17px)', lineHeight: 1.42, maxWidth: '86%' }}>
              Connect directly with local sanitation services, report illegal dumping, and follow collection progress in real time.
            </p>

            <div className="relative mt-5 overflow-hidden rounded-2xl bg-white px-4 py-3.5" style={{ boxShadow: '0 8px 22px rgba(0,0,0,.18)' }}>
              <svg viewBox="0 0 160 70" className="absolute right-0 top-0 h-full" style={{ width: '42%', opacity: .8 }} aria-hidden="true">
                <g stroke="#CFE0D6" strokeWidth="1.2" fill="none"><path d="M10 0L110 70M50 0L150 60M90 0L160 40M0 30L70 70M130 0L160 18" /></g>
                <g transform="translate(96 8) scale(.8)"><path d={PIN} fill="#E8574A" /></g>
                <g transform="translate(130 36) scale(.8)"><path d={PIN} fill="#34A867" /></g>
              </svg>
              <div className="relative" style={{ maxWidth: '78%' }}>
                <p className="flex items-center gap-2 text-[14px] font-bold tracking-wide" style={{ color: '#13231C' }}>
                  <Radio size={17} color="#E8574A" /> LIVE HOTSPOTS NEAR YOU
                </p>
                <p className="text-[13.5px] mt-1 leading-snug" style={{ color: '#3F4F46' }}>
                  {AREA} • {dash(active)} active {active === 1 ? 'report' : 'reports'} today • {dash(resolved)} resolved
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="relative z-10 -mt-12 px-4">
          <div className="grid grid-cols-3 gap-2.5 rounded-3xl bg-white p-2.5" style={{ boxShadow: '0 10px 28px rgba(20,83,45,.16)' }}>
            {[
              [<span key="c" className="relative inline-block"><Camera size={30} /><MapPin size={14} className="absolute -right-2.5 -bottom-1 rounded-full" style={{ background: '#DFEBE3' }} /></span>, 'Report Waste', 'Snap & tag illegal dumping'],
              [<Truck key="t" size={30} />, 'Track Collections', 'Real-time truck routing'],
              [<ShieldCheck key="s" size={30} />, 'Verify Progress', 'Confirm cleanups & recovery'],
            ].map(([icon, title, sub]) => (
              <div key={title} className="rounded-2xl px-1.5 py-3.5 text-center" style={{ background: '#DFEBE3' }}>
                <span className="inline-flex" style={{ color: '#14532D' }}>{icon}</span>
                <p className="font-display font-bold text-[14.5px] mt-2 leading-tight" style={{ color: '#13231C' }}>{title}</p>
                <p className="text-[12px] mt-1 leading-tight" style={{ color: '#4B5B53' }}>{sub}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="px-4 pt-5 space-y-3.5">
          <button type="button" onClick={onStart} className="btn btn-pill btn-block"
            style={{ background: '#14532D', color: '#fff', minHeight: 58, fontSize: 19, boxShadow: '0 6px 14px rgba(20,83,45,.28)' }}>
            Report an Issue Now <ArrowRight size={21} />
          </button>
          <button type="button" onClick={onLogin} className="btn btn-pill btn-block"
            style={{ background: '#fff', color: '#14532D', border: '1.5px solid #CBD9CF', minHeight: 56, fontSize: 19 }}>
            Log In to Your Account <ArrowRight size={21} />
          </button>
        </div>

        <p className="px-6 pt-4 text-center text-xs" style={{ color: '#4B5B53' }}>
          By continuing you agree to our{' '}
          <a href="/terms.html" target="_blank" rel="noreferrer" className="inline-block py-1 font-semibold underline" style={{ color: '#14532D' }}>Terms of Use</a>{' '}and{' '}
          <a href="/privacy.html" target="_blank" rel="noreferrer" className="inline-block py-1 font-semibold underline" style={{ color: '#14532D' }}>Privacy Policy</a>.
        </p>

        <div className="mt-auto pt-6">
          <div className="flex items-center justify-between gap-3 px-5 py-4"
            style={{ background: '#E4EEE6', paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)' }}>
            <div className="min-w-0">
              <p className="font-display font-bold text-[17px]" style={{ color: '#13231C' }}>Community Impact This Week:</p>
              <p className="text-[13.5px] mt-1 leading-snug" style={{ color: '#3F4F46' }}>
                {dash(cleared)} {cleared === 1 ? 'report' : 'reports'} cleared • {rate === null ? '–' : rate + '%'} response rate in your area
              </p>
            </div>
            <div className="flex shrink-0" aria-hidden="true">
              {['#B7D9C2', '#9CCBAA', '#82BD93'].map((c, i) => (
                <span key={c} className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ background: c, color: '#14532D', border: '2px solid #fff', marginLeft: i ? -10 : 0 }}>
                  <User size={20} />
                </span>
              ))}
            </div>
          </div>
        </div>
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
