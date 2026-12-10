import { useEffect, useState, useCallback } from 'react'
import { Plus, ChevronRight, MapPin, Recycle } from 'lucide-react'
import { supabase } from './supabaseClient'
import SectionTabs from './SectionTabs'
import Track from './Track'
import HomeMap from './HomeMap'
import Impact from './Impact'
import Community from './Community'
import ResidentSheet from './ResidentSheet'
import ProgressRing from './ProgressRing'
import CountUp from './CountUp'
import Celebrate from './Celebrate'
import { Badge, RANK } from './residentStatus'
import { Skeleton, Empty } from './Skeleton'
import { isUrgent, isOverdue } from './priority'
import { ago } from './time'

const CLOSED = ['collected', 'rejected', 'cancelled']
const isClosed = (r) => CLOSED.includes(r.status)
const LEVELS = [[0, 'Seedling'], [50, 'Sprout'], [150, 'Eco Warrior'], [300, 'Eco Hero']]

function Dots({ status }) {
  const n = RANK[status]
  if (n === undefined) return null
  return (
    <span className="flex gap-1" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={`h-1.5 w-4 rounded-full ${i <= n ? 'bg-green-700' : 'bg-gray-200'}`} />
      ))}
    </span>
  )
}

function Row({ r, i, onOpen }) {
  const urgent = isUrgent(r)
  const late = isOverdue(r)
  const img = r.status === 'collected' ? r.proof_url || r.photo_url : r.photo_url
  const stripe = late ? { borderLeft: '4px solid #d97706' } : urgent ? { borderLeft: '4px solid #E65100' } : {}

  return (
    <button type="button" onClick={onOpen}
      className="rise card-press w-full text-left bg-white border border-line rounded-2xl p-3 flex gap-3"
      style={{ animationDelay: Math.min(i, 8) * 45 + 'ms', ...stripe }}>
      {img
        ? <img src={img} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
        : <div className="w-14 h-14 rounded-xl bg-green-100 text-green-700 flex items-center justify-center shrink-0"><Recycle size={22} /></div>}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="font-display font-bold text-ink leading-snug">
            {r.waste_type}{r.quantity && <span className="font-sans font-medium text-muted"> · {r.quantity}</span>}
          </p>
          <Badge status={r.status} />
        </div>
        <p className="text-sm text-muted truncate">{r.address}</p>
        <div className="mt-2 flex items-center gap-2 text-xs text-muted">
          <Dots status={r.status} />
          <span>{ago(r.created_at)}</span>
          {urgent && <span className="font-semibold text-orange-800">Urgent</span>}
        </div>
        {late && <p className="text-xs text-amber-800 mt-1">Taking longer than usual</p>}
      </div>
    </button>
  )
}

export default function Citizen({ view = 'home', go, name }) {
  const [reports, setReports] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [tab, setTab] = useState('active')
  const [err, setErr] = useState('')
  const [sheetId, setSheetId] = useState(null)
  const [celebrate, setCelebrate] = useState(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('reports').select('*').order('created_at', { ascending: false })
    if (error) setErr(error.message); else { setErr(''); setReports(data || []) }
    setLoaded(true)
  }, [])

  useEffect(() => {
    load()
    const ch = supabase.channel('my-reports')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, load)
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [load])

  const live = reports.filter((r) => r.status !== 'cancelled')
  const collected = live.filter((r) => r.status === 'collected')
  const points = live.length * 10 + collected.length * 20 + live.filter((r) => r.photo_url).length * 5
  let li = 0
  LEVELS.forEach((l, i) => { if (points >= l[0]) li = i })
  const next = LEVELS[li + 1]
  const pct = next ? Math.round(((points - LEVELS[li][0]) / (next[0] - LEVELS[li][0])) * 100) : 100
  const uid = reports[0] && reports[0].user_id

  // celebrate a level only when it genuinely goes up, once
  useEffect(() => {
    if (!loaded || !uid || view !== 'home') return
    const key = 'ecotrack-level-' + uid
    let prev = null
    try { prev = localStorage.getItem(key) } catch (e) {}
    try { localStorage.setItem(key, String(li)) } catch (e) {}
    if (prev !== null && li > Number(prev)) setCelebrate(li)
  }, [loaded, uid, li, view])

  const sheet = sheetId ? reports.find((r) => r.id === sheetId) : null
  const extras = (
    <>
      {sheet && <ResidentSheet r={sheet} reload={load} onClose={() => setSheetId(null)} />}
      {celebrate !== null && <Celebrate level={LEVELS[celebrate][1]} onClose={() => setCelebrate(null)} />}
    </>
  )

  if (view === 'history') {
    const list = reports.filter((r) => (tab === 'done' ? isClosed(r) : !isClosed(r)))
    return (
      <div className="max-w-md lg:max-w-2xl mx-auto space-y-3">
        <h1 className="text-[22px] font-extrabold text-ink">My reports</h1>
        <SectionTabs view={tab} setView={setTab} loaded={loaded}
          active={reports.filter((r) => !isClosed(r)).length}
          done={reports.filter(isClosed).length} />
        {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
        {!loaded && <Skeleton />}
        <div className="space-y-3">
          {list.map((r, i) => <Row key={r.id} r={r} i={i} onOpen={() => setSheetId(r.id)} />)}
        </div>
        {extras}
      </div>
    )
  }

  const hr = new Date().getHours()
  const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening'
  const first = (name || 'there').split(' ')[0]
  const openCount = reports.filter((r) => !isClosed(r)).length
  const active = reports.filter((r) => ['assigned', 'in_progress'].includes(r.status)).length
  const summary = !loaded ? ' '
    : openCount
      ? `You have ${openCount} open report${openCount === 1 ? '' : 's'}. We will tell you at every step.`
      : 'No open reports. Spot waste near you? Report it in a minute.'

  return (
    <div className="-mx-4 -mt-4">
      <div className="bg-forest hero-contours text-white px-5 pt-3 pb-16">
        <div className="max-w-md mx-auto">
          <p className="text-sm text-white/70">{greet}</p>
          <h1 className="text-[26px] leading-tight font-extrabold">{first}</h1>
          <p className="text-sm text-white/80 mt-1 min-h-[20px]">{summary}</p>

          <div className="mt-5 flex items-center gap-4 bg-white/10 rounded-2xl p-3">
            <ProgressRing pct={pct} size={64}>
              <span className="font-display font-extrabold text-lg"><CountUp value={points} /></span>
            </ProgressRing>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold">{LEVELS[li][1]} <span className="text-white/60 font-normal">· eco points</span></p>
              <p className="text-xs text-white/75 mt-1">{next ? `${next[0] - points} points to ${next[1]}` : 'Top level reached'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 -mt-10 space-y-5 pb-2">
        <button type="button" onClick={() => go('report')}
          className="card-press w-full bg-white rounded-2xl p-4 flex items-center gap-4 text-left lift">
          <span className="w-12 h-12 rounded-xl bg-green-700 text-white flex items-center justify-center shrink-0"><Plus size={26} /></span>
          <span className="flex-1">
            <span className="block font-display font-bold text-gray-900">Report waste</span>
            <span className="block text-sm text-gray-500">Photo, place, done. About a minute.</span>
          </span>
          <ChevronRight size={20} className="text-gray-400" />
        </button>

        <div className="bg-white border border-line rounded-2xl grid grid-cols-3 divide-x divide-line text-center">
          {[['Open', openCount], ['In progress', active], ['Completed', collected.length]].map(([label, v]) => (
            <button key={label} type="button" onClick={() => go('history')} className="card-press py-3 min-h-[64px]">
              <p className="font-display text-xl font-extrabold text-ink"><CountUp value={v} /></p>
              <p className="text-xs text-muted">{label}</p>
            </button>
          ))}
        </div>

        <button type="button" onClick={() => go('nearby')}
          className="card-press w-full bg-white border border-line rounded-2xl px-4 min-h-[56px] flex items-center gap-3 text-left">
          <span className="w-9 h-9 rounded-full bg-green-100 text-green-800 flex items-center justify-center"><MapPin size={18} /></span>
          <span className="flex-1 text-sm font-semibold text-ink">Reports near you</span>
          <ChevronRight size={18} className="text-muted" />
        </button>

        {err && <p role="alert" className="text-sm text-red-700">{err}</p>}

        <Track reports={reports} go={go} />
        <HomeMap reports={reports} />
        <Impact reports={live} />
        <Community />

        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-gray-900">Recent reports</h2>
          {reports.length > 3 && (
            <button type="button" onClick={() => go('history')} className="text-sm font-semibold text-green-800 min-h-[40px] px-1">See all</button>
          )}
        </div>
        {!loaded && <Skeleton rows={2} />}
        {loaded && reports.length === 0 && (
          <Empty title="No reports yet" text="Send your first report and follow it until it is cleared."
            action={{ label: 'Report waste', onClick: () => go('report') }} />
        )}
        <div className="space-y-3">
          {reports.slice(0, 3).map((r, i) => <Row key={r.id} r={r} i={i} onOpen={() => setSheetId(r.id)} />)}
        </div>
      </div>
      {extras}
    </div>
  )
}
