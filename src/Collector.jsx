import { useEffect, useState, useCallback } from 'react'
import { MapPin, Recycle, ClipboardList, CheckCircle2, AlertTriangle, Clock, ChevronDown, Truck } from 'lucide-react'
import { supabase } from './supabaseClient'
import { distKm, fmtKm } from './geo'
import { isUrgent, isOverdue } from './priority'
import { fmtPref } from './schedule'
import { ago } from './time'
import { StatusBadge, SegTabs } from './ui'
import JobActions from './JobActions'
import TaskDetail from './TaskDetail'
import CollectorMap from './CollectorMap'
import LocationBanner from './LocationBanner'
import Hero, { HeroStats, greeting } from './Hero'
import Ring from './Ring'
import { Skeleton, Empty } from './Skeleton'

function Thumb({ j, size = 56 }) {
  const img = j.status === 'collected' ? j.proof_url || j.photo_url : j.photo_url
  return img
    ? <img src={img} alt="" style={{ width: size, height: size }} className="rounded-xl object-cover shrink-0" />
    : <div style={{ width: size, height: size }} className="rounded-xl bg-green-100 text-green-700 flex items-center justify-center shrink-0"><Recycle size={22} /></div>
}

function Current({ j, pos, onOpen, onChanged }) {
  const urgent = isUrgent(j) || isOverdue(j)
  const away = pos ? distKm(pos.lat, pos.lng, j.lat, j.lng) : null
  return (
    <article className="bg-white border border-line rounded-2xl p-4 lift">
      <p className="text-[12px] font-bold uppercase tracking-wide" style={{ color: urgent ? '#B45309' : '#14532D' }}>
        Current Assignment{urgent ? ' (Urgent)' : ''}
      </p>
      <button type="button" onClick={onOpen} className="w-full text-left flex gap-3 mt-2">
        <div className="flex-1 min-w-0">
          <p className="font-display font-bold text-[19px] leading-snug text-ink">
            {j.waste_type}{j.quantity && <span className="font-sans font-medium text-muted"> • {j.quantity}</span>}
          </p>
          <p className="text-[15px] text-ink mt-1">{j.description || j.address}</p>
          {j.description && <p className="text-[13px] text-muted truncate">{j.address}</p>}
          <p className="text-[13px] text-muted mt-1.5">Verified resident report • {ago(j.created_at)}</p>
        </div>
        <Thumb j={j} size={78} />
      </button>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted border-t border-line mt-3 pt-3">
        <MapPin size={16} className="shrink-0" />
        <span>{away !== null ? `${fmtKm(away)} away` : 'Location off'}</span>
        {j.preferred_date && <span>• Preferred {fmtPref(j)}</span>}
        <StatusBadge status={j.status} className="ml-auto" />
      </div>
      <div className="mt-3"><JobActions j={j} onChanged={onChanged} /></div>
    </article>
  )
}

function QueueRow({ j, pos, first, onOpen, onChanged }) {
  const [open, setOpen] = useState(false)
  const away = pos ? distKm(pos.lat, pos.lng, j.lat, j.lng) : null
  return (
    <div className="bg-white border border-line rounded-2xl overflow-hidden">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="w-full flex items-center gap-2 px-4 min-h-[56px] text-left text-sm">
        <span className="flex-1 min-w-0 truncate">
          <b className="text-ink">{first ? 'Next Up:' : 'Then:'}</b>{' '}
          <span className="text-ink">{j.waste_type}</span>
          <span className="text-muted"> • {j.address}{away !== null ? ` • ${fmtKm(away)}` : ''}</span>
        </span>
        <ChevronDown size={18} className={`text-muted shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-4 pb-4 pt-3 space-y-3 border-t border-line">
          <button type="button" onClick={onOpen} className="w-full text-left flex gap-3">
            <Thumb j={j} />
            <div className="flex-1 min-w-0 text-sm">
              <div className="flex items-start justify-between gap-2">
                <p className="font-display font-bold text-ink">{j.waste_type}{j.quantity && <span className="font-sans font-medium text-muted"> • {j.quantity}</span>}</p>
                <StatusBadge status={j.status} />
              </div>
              <p className="text-muted">{j.description || j.address}</p>
              <p className="text-xs text-muted mt-1 flex items-center gap-1"><Clock size={12} />Reported {ago(j.created_at)}{j.preferred_date ? ` • Preferred ${fmtPref(j)}` : ''}</p>
            </div>
          </button>
          <JobActions j={j} onChanged={onChanged} />
        </div>
      )}
    </div>
  )
}

function DoneRow({ j, onOpen }) {
  return (
    <button type="button" onClick={onOpen} className="w-full text-left bg-white border border-line rounded-2xl p-3 flex gap-3 card-press">
      <Thumb j={j} />
      <div className="flex-1 min-w-0 text-sm">
        <div className="flex items-start justify-between gap-2">
          <p className="font-display font-bold text-ink">{j.waste_type}</p>
          <StatusBadge status={j.status} />
        </div>
        <p className="text-muted truncate">{j.address}</p>
        <p className="text-xs text-muted mt-1">Completed {ago(j.collected_at)}</p>
      </div>
    </button>
  )
}

function Stats({ jobs }) {
  const open = jobs.filter((j) => j.status !== 'collected')
  const done = jobs.filter((j) => j.status === 'collected')
  const rated = done.filter((j) => j.rating)
  const hrs = done.filter((j) => j.started_at && j.collected_at)
    .map((j) => (new Date(j.collected_at) - new Date(j.started_at)) / 36e5)
  const overdue = open.filter(isOverdue).length
  const rate = jobs.length ? Math.round((done.length / jobs.length) * 100) : 0

  const day0 = new Date()
  day0.setHours(0, 0, 0, 0)
  const week = [...Array(7)].map((_, i) => {
    const d = new Date(day0)
    d.setDate(d.getDate() - (6 - i))
    const e = new Date(d)
    e.setDate(e.getDate() + 1)
    return {
      label: d.toLocaleDateString('en', { weekday: 'short' }),
      n: done.filter((j) => j.collected_at && new Date(j.collected_at) >= d && new Date(j.collected_at) < e).length,
    }
  })
  const weekTotal = week.reduce((a, w) => a + w.n, 0)
  const max = Math.max(1, ...week.map((w) => w.n))

  const tiles = [
    ['In progress', jobs.filter((j) => j.status === 'in_progress').length],
    ['Completed this week', weekTotal],
    ['Average time on site', hrs.length ? (hrs.reduce((a, b) => a + b, 0) / hrs.length).toFixed(1) + ' h' : '-'],
    [`Average rating (${rated.length} rated)`, rated.length ? (rated.reduce((a, j) => a + j.rating, 0) / rated.length).toFixed(1) + ' / 5' : '-'],
  ]

  return (
    <div className="space-y-3">
      <div className="bg-white border border-line rounded-2xl p-4 flex items-center gap-4">
        <Ring pct={rate} size={104} stroke={10}>
          <span className="font-display text-2xl font-extrabold text-ink num">{rate}%</span>
          <span className="text-[10px] text-muted">completion rate</span>
        </Ring>
        <ul className="flex-1 space-y-2.5 text-sm">
          <li className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-muted"><CheckCircle2 size={16} className="text-green-700" />Completed</span>
            <b className="num text-ink">{done.length}</b>
          </li>
          <li className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-muted"><Clock size={16} className="text-amber-600" />Pending</span>
            <b className="num text-ink">{open.length}</b>
          </li>
          <li className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-muted"><AlertTriangle size={16} className="text-red-600" />Overdue</span>
            <b className="num text-ink">{overdue}</b>
          </li>
        </ul>
      </div>

      <div className="bg-white border border-line rounded-2xl grid grid-cols-2">
        {tiles.map(([label, value], i) => (
          <div key={label} className={`p-4 border-line ${i % 2 === 0 ? 'border-r' : ''} ${i < 2 ? 'border-b' : ''}`}>
            <p className="font-display text-2xl font-extrabold text-ink num">{value}</p>
            <p className="text-xs text-muted mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-line rounded-2xl p-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display font-bold text-ink">Jobs Trend</h2>
          <span className="text-xs text-muted">{weekTotal} in 7 days</span>
        </div>
        <div className="mt-4 flex items-end gap-2 h-28">
          {week.map((w, i) => (
            <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
              <span className="text-[11px] font-semibold text-ink">{w.n || ''}</span>
              <div className="w-full rounded-t-md bg-green-700" style={{ height: (w.n / max) * 70 + '%', minHeight: w.n ? 4 : 2, opacity: w.n ? 1 : 0.2 }} />
              <span className="text-[10px] text-muted mt-1">{w.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Collector({ name, startPage = 'jobs' }) {
  const [jobs, setJobs] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [loadErr, setLoadErr] = useState('')
  const [page, setPage] = useState(startPage)
  const [view, setView] = useState('open')
  const [pos, setPos] = useState(null)
  const [sel, setSel] = useState(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('reports').select('*').order('created_at', { ascending: false })
    if (error) setLoadErr(error.message); else { setLoadErr(''); setJobs(data || []) }
    setLoaded(true)
  }, [])

  useEffect(() => {
    load()
    const ch = supabase.channel('collector-jobs')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, load)
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [load])

  useEffect(() => {
    if (!navigator.geolocation) return
    const id = navigator.geolocation.watchPosition(
      (p) => setPos({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => {},
      { enableHighAccuracy: true, maximumAge: 10000 }
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [])

  const openJob = (id) => { setSel(id); document.getElementById('app-main')?.scrollTo(0, 0) }

  const selected = sel ? jobs.find((j) => j.id === sel) : null
  if (selected) {
    return <TaskDetail j={selected} pos={pos} onChanged={load} onBack={() => setSel(null)} />
  }
  if (page === 'map' && loaded) {
    return <CollectorMap jobs={jobs} pos={pos} page={page} setPage={setPage} onOpen={openJob} />
  }

  const open = jobs.filter((j) => j.status !== 'collected')
  const done = jobs.filter((j) => j.status === 'collected')
    .sort((a, b) => new Date(b.collected_at || 0) - new Date(a.collected_at || 0))
  const d = (j) => (pos ? distKm(pos.lat, pos.lng, j.lat, j.lng) : 0)
  const rank = (j) => (isOverdue(j) || isUrgent(j) ? 0 : 1)
  const queue = [...open].sort((a, b) => rank(a) - rank(b) || d(a) - d(b))
  const first = (name || 'Collector').split(' ')[0]

  const today = new Date().toDateString()
  const weekAgo = Date.now() - 7 * 864e5
  const assigned = jobs.filter((j) => j.status === 'assigned').length
  const inProgress = jobs.filter((j) => j.status === 'in_progress').length
  const doneToday = done.filter((j) => j.collected_at && new Date(j.collected_at).toDateString() === today).length
  const doneWeek = done.filter((j) => j.collected_at && new Date(j.collected_at).getTime() > weekAgo).length

  const sub = !loaded ? ' ' : open.length ? `${open.length} open • urgent first, then nearest` : 'Nothing waiting right now'

  return (
    <div className="max-w-md lg:max-w-2xl mx-auto">
      <Hero kind="plain" bleed pad="pb-14">
        <p className="text-[17px] text-white/85">{greeting()},</p>
        <h1 className="text-[34px] font-extrabold leading-tight">{first}</h1>
        <p className="text-sm text-white/75 mt-1 min-h-[20px]">{sub}</p>
      </Hero>
      <HeroStats variant="center" items={[
        { icon: ClipboardList, label: 'Assigned Jobs', value: assigned, color: '#2F7D45' },
        { icon: Truck, label: 'In Progress', value: inProgress, color: '#D97706' },
        { icon: CheckCircle2, label: 'Done Today', value: doneToday, sub: `${doneWeek} this week`, color: '#2F7D45' },
      ]} />

      <div className="sticky top-0 z-10 -mx-4 px-4 py-3 mt-2 bg-page">
        <SegTabs label="Collector sections" tone="dark" value={page} onChange={setPage}
          tabs={[['jobs', `Active Jobs (${open.length})`], ['map', 'Route Map'], ['stats', 'Performance & Stats']]} />
      </div>

      <div className="space-y-3 pt-1 pb-4">
        <LocationBanner />

        {loadErr && (
          <div role="alert" className="bg-red-50 text-red-800 rounded-xl px-3 py-2.5 text-sm flex items-center justify-between gap-3">
            <span>{loadErr}</span>
            <button type="button" onClick={load} className="font-semibold underline shrink-0">Try again</button>
          </div>
        )}

        {page === 'jobs' && (
          <>
            <div className="flex gap-2">
              {[['open', `Open (${open.length})`], ['done', `Completed (${done.length})`]].map(([k, label]) => (
                <button key={k} type="button" onClick={() => setView(k)} aria-pressed={view === k}
                  className={`rounded-full px-3.5 min-h-[36px] text-sm font-semibold border ${view === k ? 'bg-forest text-white border-forest' : 'bg-white text-ink border-line'}`}>
                  {label}
                </button>
              ))}
            </div>

            {!loaded && <Skeleton rows={2} />}
            {loaded && view === 'open' && queue.length === 0 && (
              <Empty title="No open jobs" text="Jobs the admin assigns to you will appear here." />
            )}
            {loaded && view === 'done' && done.length === 0 && (
              <Empty title="Nothing completed yet" text="Finished jobs will be listed here." />
            )}

            {view === 'open' && queue[0] && (
              <Current j={queue[0]} pos={pos} onOpen={() => openJob(queue[0].id)} onChanged={load} />
            )}
            {view === 'open' && queue.slice(1).map((j, i) => (
              <QueueRow key={j.id} j={j} pos={pos} first={i === 0} onOpen={() => openJob(j.id)} onChanged={load} />
            ))}
            {view === 'done' && done.map((j) => <DoneRow key={j.id} j={j} onOpen={() => openJob(j.id)} />)}
          </>
        )}

        {page === 'stats' && (loaded ? <Stats jobs={jobs} /> : <Skeleton rows={2} />)}
      </div>
    </div>
  )
}
