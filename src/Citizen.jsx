import { useEffect, useState, useCallback } from 'react'
import { ChevronRight, Recycle, Camera, Award, Gift, Activity, AlertTriangle, Clock, BadgeCheck, ArrowRight } from 'lucide-react'
import { supabase } from './supabaseClient'
import SectionTabs from './SectionTabs'
import Track from './Track'
import HomeMap from './HomeMap'
import Impact from './Impact'
import Community from './Community'
import ResidentSheet from './ResidentSheet'
import EcoSheet from './EcoSheet'
import Hero, { HeroStats, greeting } from './Hero'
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
  const weekAgo = Date.now() - 7 * 864e5
  const doneWeek = collected.filter((r) => r.collected_at && new Date(r.collected_at).getTime() > weekAgo).length
  const summary = !loaded ? ' '
    : reports.length === 0
      ? 'No reports yet. Report waste near you.'
      : `${openCount} active report${openCount === 1 ? '' : 's'} • ${collected.length} resolved`

  return (
    <div className="-mx-4 -mt-4">
      <Hero kind="plain" pad="pb-14">
        <h1 className="text-[23px] font-extrabold leading-tight">{greeting()}, {first}</h1>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-white/80 min-h-[20px]">
          <Activity size={16} className="shrink-0" />{summary}
        </p>
      </Hero>

      <div className="max-w-md lg:max-w-2xl mx-auto px-4 -mt-11 space-y-4 pb-2 relative z-10">
        <button type="button" onClick={() => setEcoOpen(true)}
          className="card-press w-full text-left rounded-2xl bg-white border border-line p-4 lift">
          <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-wide" style={{ color: '#1B7F47' }}>
            <Award size={16} /> Your Eco Points
          </p>
          <p className="font-display text-[40px] font-extrabold text-ink num leading-none mt-1.5"><CountUp value={points} /></p>
          <div className="flex items-end gap-3 mt-3">
            <div className="flex-1 min-w-0">
              <div className="h-2.5 bg-green-100 rounded-full overflow-hidden">
                <div className="h-full bg-green-700 rounded-full" style={{ width: pct + '%' }} />
              </div>
              <p className="text-xs text-muted mt-1.5">{next ? `${next[0] - points} points until ${next[1]} level` : 'Top level reached'}</p>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-100/70 px-3 min-h-[40px] text-sm font-semibold text-green-800">
              <Gift size={16} /> View Rewards <ArrowRight size={15} />
            </span>
          </div>
        </button>

        <button type="button" onClick={() => go('report')} className="card-press w-full rounded-2xl text-white text-center px-4 py-3.5"
          style={{ background: 'linear-gradient(180deg, #27995A, #1B7F47)', border: '1px solid #167A41', boxShadow: '0 6px 16px rgba(27,127,71,.28)' }}>
          <span className="flex items-center justify-center gap-2 font-display font-extrabold text-[19px]">
            <Camera size={22} /> Report Waste Hotspot <ArrowRight size={20} />
          </span>
          <span className="block text-[13px] text-white/90 mt-0.5">Snap photo, tag location &amp; alert sanitation</span>
        </button>

        <HeroStats variant="split" overlap={false} items={[
          { icon: AlertTriangle, label: 'Open', value: <CountUp value={openCount} />, color: '#14532D', onClick: () => go('history') },
          { icon: Clock, label: 'In Progress', value: <CountUp value={active} />, color: '#14532D', onClick: () => go('history') },
          { icon: BadgeCheck, label: 'Completed', value: <CountUp value={collected.length} />, sub: doneWeek > 0 ? `+${doneWeek} this week` : 'None this week', color: '#1B7F47', onClick: () => go('history') },
        ]} />

        {err && <p role="alert" className="text-sm text-red-700">{err}</p>}

        <HomeMap reports={reports} go={go} />
        <Track reports={reports} go={go} />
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
