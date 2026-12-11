import { useEffect, useState, useCallback } from 'react'
import { ChevronRight, MapPin, Recycle, Camera, Star, FolderOpen, Clock, CheckCircle2 } from 'lucide-react'
import { supabase } from './supabaseClient'
import SectionTabs from './SectionTabs'
import Track from './Track'
import HomeMap from './HomeMap'
import Impact from './Impact'
import Community from './Community'
import ResidentSheet from './ResidentSheet'
import EcoSheet from './EcoSheet'
import Hero, { greeting } from './Hero'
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
  const [ecoOpen, setEcoOpen] = useState(false)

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
      {ecoOpen && <EcoSheet reports={reports} points={points} li={li} pct={pct} levels={LEVELS} onClose={() => setEcoOpen(false)} />}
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

  const first = (name || 'there').split(' ')[0]
  const openCount = reports.filter((r) => !isClosed(r)).length
  const active = reports.filter((r) => ['assigned', 'in_progress'].includes(r.status)).length
  const summary = !loaded ? ' '
    : openCount
      ? `You have ${openCount} open report${openCount === 1 ? '' : 's'}. We will tell you at every step.`
      : 'No open reports. Spot waste near you? Report it in a minute.'

  return (
    <div className="-mx-4 -mt-4">
      <Hero kind="city" pad="pb-16">
        <p className="text-sm text-white/70">{greeting()}</p>
        <h1 className="text-[28px] leading-tight font-extrabold">{first}</h1>
        <p className="text-sm text-white/80 mt-1 max-w-[15rem] min-h-[20px]">{summary}</p>
      </Hero>

      <div className="max-w-md lg:max-w-2xl mx-auto px-4 -mt-10 space-y-4 pb-2 relative z-10">
        <button type="button" onClick={() => setEcoOpen(true)}
          className="card-press w-full text-left rounded-2xl bg-green-100 border border-green-200 p-3.5 flex items-center gap-3.5 lift">
          <span className="w-12 h-12 rounded-full bg-white border-2 border-green-700 text-green-800 flex items-center justify-center shrink-0">
            <Star size={22} />
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-xs font-semibold text-green-800">Your eco points</span>
            <span className="block font-display text-2xl font-extrabold text-ink num leading-tight"><CountUp value={points} /></span>
            <span className="block h-1.5 rounded-full bg-white/80 mt-1.5 overflow-hidden">
              <span className="block h-full bg-green-700 rounded-full" style={{ width: pct + '%' }} />
            </span>
            <span className="block text-[11px] text-muted mt-1">{next ? `${next[0] - points} points to ${next[1]}` : 'Top level reached'}</span>
          </span>
          <ChevronRight size={20} className="text-green-800 shrink-0" />
        </button>

        <button type="button" onClick={() => go('report')} className="btn btn-primary btn-pill btn-block card-press"
          style={{ minHeight: 60, fontSize: 18 }}>
          <Camera size={24} />
          <span className="flex-1 text-center font-display">Report waste</span>
          <ChevronRight size={22} />
        </button>

        <div className="bg-white border border-line rounded-2xl grid grid-cols-3 divide-x divide-line text-center">
          {[[FolderOpen, 'Open', openCount], [Clock, 'In progress', active], [CheckCircle2, 'Completed', collected.length]].map(([Icon, label, v]) => (
            <button key={label} type="button" onClick={() => go('history')} className="card-press py-3 min-h-[76px]">
              <Icon size={20} className="mx-auto text-green-700" />
              <p className="font-display text-xl font-extrabold text-ink num mt-0.5"><CountUp value={v} /></p>
              <p className="text-xs text-muted">{label}</p>
            </button>
          ))}
        </div>

        <button type="button" onClick={() => go('nearby')}
          className="card-press w-full bg-green-100/60 border border-green-200 rounded-2xl px-4 min-h-[60px] flex items-center gap-3 text-left">
          <span className="w-9 h-9 rounded-full bg-white text-green-800 flex items-center justify-center"><MapPin size={18} /></span>
          <span className="flex-1">
            <span className="block text-sm font-semibold text-ink">Reports near you</span>
            <span className="block text-xs text-muted">View nearby waste reports</span>
          </span>
          <ChevronRight size={18} className="text-green-800" />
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
