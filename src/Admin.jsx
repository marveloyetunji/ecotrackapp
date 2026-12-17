import { useEffect, useState, useCallback, useMemo } from 'react'
import { Search, Download, SlidersHorizontal, ChevronRight, Recycle, Clock, Inbox, Truck, CheckCircle2, Phone } from 'lucide-react'
import { supabase } from './supabaseClient'
import Analytics from './Analytics'
import AdminMap from './AdminMap'
import ReportSheet from './ReportSheet'
import Avatar from './Avatar'
import Hero, { HeroStats, greeting } from './Hero'
import { Skeleton, Empty } from './Skeleton'
import { StatusBadge, SegTabs } from './ui'
import { exportCsv } from './exportCsv'
import { isUrgent, isOverdue } from './priority'
import { ago } from './time'

const TABS = [['overview', 'Overview'], ['reports', 'Live Reports'], ['map', 'Map View'], ['collectors', 'Collectors']]
const isClosed = (r) => ['collected', 'rejected', 'cancelled'].includes(r.status)
const FILTERS = [
  ['open', 'All open', (r) => !isClosed(r)],
  ['pending', 'Received', (r) => r.status === 'pending'],
  ['approved', 'Approved', (r) => r.status === 'approved'],
  ['active', 'With collectors', (r) => ['assigned', 'in_progress'].includes(r.status)],
  ['overdue', 'Overdue', (r) => isOverdue(r)],
  ['collected', 'Completed', (r) => r.status === 'collected'],
  ['closed', 'Rejected or cancelled', (r) => ['rejected', 'cancelled'].includes(r.status)],
]

function ReportRow({ r, who, onOpen }) {
  const urgent = isUrgent(r)
  const late = isOverdue(r)
  const col = r.assigned_to ? (who[r.assigned_to] || {}).name : null
  const rep = (who[r.user_id] || {}).name
  const img = r.status === 'collected' ? r.proof_url || r.photo_url : r.photo_url

  return (
    <button type="button" onClick={onOpen}
      className="w-full text-left bg-white border border-line rounded-2xl p-3 flex gap-3"
      style={late ? { borderLeft: '4px solid #C62828' } : urgent ? { borderLeft: '4px solid #E65100' } : undefined}>
      {img
        ? <img src={img} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
        : <div className="w-14 h-14 rounded-xl bg-green-100 text-green-700 flex items-center justify-center shrink-0"><Recycle size={22} /></div>}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="font-display font-bold text-ink leading-snug">
            {r.waste_type}{r.quantity && <span className="font-sans font-medium text-muted"> · {r.quantity}</span>}
          </p>
          <StatusBadge status={r.status} />
        </div>
        <p className="text-sm text-muted truncate">{r.address}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
          {rep && <span>{rep}</span>}
          <span className="flex items-center gap-1"><Clock size={12} />{ago(r.created_at)}</span>
          {col && <span className="text-green-800 font-semibold">{col}</span>}
          {urgent && <span className="font-semibold text-orange-800">Urgent</span>}
          {late && <span className="font-semibold text-red-700">Overdue</span>}
        </div>
      </div>
    </button>
  )
}

export default function Admin({ name, startPage = 'overview' }) {
  const [reports, setReports] = useState([])
  const [people, setPeople] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [loadErr, setLoadErr] = useState('')
  const [page, setPage] = useState(startPage)
  const [fStatus, setFStatus] = useState('open')
  const [q, setQ] = useState('')
  const [fType, setFType] = useState('')
  const [fCol, setFCol] = useState('')
  const [more, setMore] = useState(false)
  const [sheetId, setSheetId] = useState(null)

  const load = useCallback(async () => {
    const [r, p] = await Promise.all([
      supabase.from('reports').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('id,name,phone,role,avatar_url'),
    ])
    if (r.error) setLoadErr(r.error.message); else { setLoadErr(''); setReports(r.data || []) }
    if (!p.error) setPeople(p.data || [])
    setLoaded(true)
  }, [])

  useEffect(() => {
    load()
    const ch = supabase.channel('admin-reports')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, load)
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [load])

  const who = useMemo(() => Object.fromEntries(people.map((p) => [p.id, p])), [people])
  const collectors = people.filter((p) => p.role === 'collector')
  const nameOf = (id) => (who[id] || {}).name || 'Collector'
  const sheet = sheetId ? reports.find((r) => r.id === sheetId) : null
  const sheetEl = sheet
    ? <ReportSheet r={sheet} collectors={collectors} who={who} reload={load} onClose={() => setSheetId(null)} />
    : null

  if (page === 'map' && loaded) {
    return (
      <>
        <AdminMap reports={reports} collectors={collectors} page={page} setPage={setPage} onOpen={setSheetId} />
        {sheetEl}
      </>
    )
  }

  const DAY = 864e5
  const t0 = new Date(); t0.setHours(0, 0, 0, 0)
  const today0 = t0.getTime()
  const colAt = (r) => (r.collected_at ? new Date(r.collected_at).getTime() : 0)
  const madeAt = (r) => new Date(r.created_at).getTime()

  const pending = reports.filter((r) => r.status === 'pending')
  const unassigned = reports.filter((r) => r.status === 'approved')
  const overdue = reports.filter(isOverdue)
  const active = reports.filter((r) => ['assigned', 'in_progress'].includes(r.status)).length
  const doneToday = reports.filter((r) => r.status === 'collected' && colAt(r) >= today0).length
  const doneYest = reports.filter((r) => r.status === 'collected' && colAt(r) >= today0 - DAY && colAt(r) < today0).length
  const deltaText = doneYest > 0
    ? `${doneToday >= doneYest ? '+' : ''}${Math.round(((doneToday - doneYest) / doneYest) * 100)}% vs yesterday`
    : `${doneYest} yesterday`

  const oldest = (arr) => [...arr].sort((a, b) => madeAt(a) - madeAt(b))[0]
  const brief = (r) => (r ? `${r.waste_type} • ${r.address || 'No address'}` : '')
  const od = oldest(overdue)
  const odCol = od && od.assigned_to ? who[od.assigned_to] : null
  const attention = [
    { key: 'un', title: `Unassigned Reports (${unassigned.length})`, sub: brief(oldest(unassigned)), action: 'Assign Now', count: unassigned.length, go: () => { setFStatus('approved'); setPage('reports') } },
    { key: 'rv', title: `Awaiting Review (${pending.length})`, sub: brief(oldest(pending)), action: 'Review Now', count: pending.length, go: () => { setFStatus('pending'); setPage('reports') } },
    { key: 'dl', title: `Delayed Collection (${overdue.length})`, sub: brief(od), action: odCol && odCol.phone ? 'Contact Collector' : 'View', count: overdue.length, href: odCol && odCol.phone ? `tel:${odCol.phone}` : null, go: () => { setFStatus('overdue'); setPage('reports') } },
  ].filter((a) => a.count > 0)
  const attentionTotal = unassigned.length + pending.length + overdue.length

  const days = [...Array(7)].map((_, i) => {
    const d0 = today0 - (6 - i) * DAY
    return {
      label: new Date(d0).toLocaleDateString('en', { weekday: 'short' }),
      made: reports.filter((r) => r.status !== 'cancelled' && madeAt(r) >= d0 && madeAt(r) < d0 + DAY).length,
      done: reports.filter((r) => r.status === 'collected' && colAt(r) >= d0 && colAt(r) < d0 + DAY).length,
    }
  })
  const weekDone = days.reduce((a, x) => a + x.done, 0)
  const weekMade = days.reduce((a, x) => a + x.made, 0)
  const prevDone = reports.filter((r) => r.status === 'collected' && colAt(r) >= today0 - 13 * DAY && colAt(r) < today0 - 6 * DAY).length
  const diff = weekDone - prevDone
  const responded = reports.filter((r) => !['cancelled', 'pending'].includes(r.status) && madeAt(r) >= today0 - 6 * DAY).length
  const respRate = weekMade > 0 ? Math.round((100 * responded) / weekMade) : null
  const maxBar = Math.max(1, ...days.map((x) => Math.max(x.made, x.done)))

  const withJobs = collectors.filter((c) => reports.some((r) => r.assigned_to === c.id && ['assigned', 'in_progress'].includes(r.status))).length

  const perf = collectors.map((c) => {
    const mine = reports.filter((r) => r.assigned_to === c.id)
    const done = mine.filter((r) => r.status === 'collected')
    const rated = done.filter((r) => r.rating)
    const hrs = done.filter((r) => r.collected_at).map((r) => (new Date(r.collected_at) - new Date(r.created_at)) / 36e5)
    return {
      id: c.id, name: c.name || 'Collector', phone: c.phone, avatar: c.avatar_url,
      open: mine.filter((r) => ['assigned', 'in_progress'].includes(r.status)).length, done: done.length,
      rating: rated.length ? (rated.reduce((a, r) => a + r.rating, 0) / rated.length).toFixed(1) : '-',
      avg: hrs.length ? (hrs.reduce((a, b) => a + b, 0) / hrs.length).toFixed(1) : '-',
    }
  })

  const test = FILTERS.find((f) => f[0] === fStatus)[2]
  const term = q.trim().toLowerCase()
  const shown = reports.filter((r) =>
    test(r) &&
    (!fType || r.waste_type === fType) &&
    (!fCol || (fCol === 'none' ? !r.assigned_to : r.assigned_to === fCol)) &&
    (!term || [r.address, r.description, r.waste_type, (who[r.user_id] || {}).name].join(' ').toLowerCase().includes(term))
  )
  const types = [...new Set(reports.map((r) => r.waste_type))]
  const first = (name || 'Admin').split(' ')[0]
  const sub = !loaded ? ' ' : `Administrator • ${pending.length} ${pending.length === 1 ? 'item' : 'items'} awaiting review`

  return (
    <div className="max-w-md lg:max-w-3xl mx-auto">
      <Hero kind="plain" bleed pad="pb-14">
        <h1 className="text-[28px] font-extrabold leading-tight">{greeting()}, {first}</h1>
        <p className="text-sm text-white/80 mt-1 min-h-[20px]">{sub}</p>
      </Hero>
      <HeroStats variant="left" items={[
        { icon: Inbox, label: 'Awaiting Review', value: pending.length, tone: 'amber', color: '#B45309', onClick: () => { setFStatus('pending'); setPage('reports') } },
        { icon: Truck, label: 'With Collectors', value: active, color: '#4B5B53', onClick: () => { setFStatus('active'); setPage('reports') } },
        { icon: CheckCircle2, label: 'Completed Today', value: doneToday, sub: deltaText, color: '#1B7F47', onClick: () => { setFStatus('collected'); setPage('reports') } },
      ]} />

      <div className="sticky top-0 z-10 -mx-4 px-4 py-3 mt-2 bg-page">
        <SegTabs label="Admin sections" tone="dark" tabs={TABS} value={page} onChange={setPage} />
      </div>

      <div className="space-y-3 pt-1 pb-4">
        {loadErr && (
          <div role="alert" className="bg-red-50 text-red-800 rounded-xl px-3 py-2.5 text-sm flex items-center justify-between gap-3">
            <span>{loadErr}</span>
            <button type="button" onClick={load} className="font-semibold underline shrink-0">Try again</button>
          </div>
        )}
        {!loaded && <Skeleton rows={3} />}

        {loaded && page === 'overview' && (
          <>
            <div className="bg-white border border-line rounded-2xl overflow-hidden">
              <div className="flex items-center gap-2.5 px-4 py-3 bg-red-50 border-b border-red-100">
                <span className={`w-2.5 h-2.5 rounded-full ${attentionTotal ? 'bg-red-500' : 'bg-green-600'}`} />
                <h2 className="font-display font-bold text-ink">Needs your attention ({attentionTotal})</h2>
              </div>
              {attention.length === 0 && <p className="px-4 py-4 text-sm text-muted">All clear. Nothing needs your attention right now.</p>}
              {attention.map((a) => (
                <div key={a.key} className="flex items-center gap-3 px-4 py-3 border-b border-line last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-bold text-ink text-[15px]">{a.title}</p>
                    <p className="text-[13px] text-muted truncate">{a.sub}</p>
                  </div>
                  {a.href
                    ? <a href={a.href} className="shrink-0 min-h-[44px] flex items-center gap-1 text-sm font-semibold text-green-800">{a.action} <ChevronRight size={16} /></a>
                    : <button type="button" onClick={a.go} className="shrink-0 min-h-[44px] flex items-center gap-1 text-sm font-semibold text-green-800">{a.action} <ChevronRight size={16} /></button>}
                </div>
              ))}
            </div>

            <div className="bg-white border border-line rounded-2xl p-4">
              <h2 className="font-display font-bold text-ink">Weekly Collections</h2>
              <div className="mt-3 flex gap-3">
                <div className="w-[40%] shrink-0">
                  <p className="font-display text-[32px] font-extrabold text-ink num leading-none">{weekDone}</p>
                  <p className="text-[13px] font-semibold text-ink mt-1">Reports Collected</p>
                  <p className="text-xs text-muted mt-1">{respRate === null ? 'No reports this week' : `${respRate}% response rate`}</p>
                  {prevDone + weekDone > 0 && (
                    <span className="inline-block mt-2 rounded-lg bg-green-100 text-green-800 text-xs font-semibold px-2 py-1">
                      {diff > 0 ? '+' : ''}{diff} from last week
                    </span>
                  )}
                </div>
                <div className="flex-1 flex items-end justify-between gap-1">
                  {days.map((x, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center">
                      <div className="flex items-end justify-center gap-[2px] w-full" style={{ height: 88 }}>
                        <div className="w-[8px] rounded-t-sm" style={{ height: (x.made / maxBar) * 100 + '%', minHeight: x.made ? 3 : 0, background: '#A8D5B5' }} />
                        <div className="w-[8px] rounded-t-sm" style={{ height: (x.done / maxBar) * 100 + '%', minHeight: x.done ? 3 : 0, background: '#14532D' }} />
                      </div>
                      <span className="text-[10px] text-muted mt-1">{x.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-4 mt-3 text-[11px] text-muted">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: '#14532D' }} />Collected</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: '#A8D5B5' }} />New reports</span>
              </div>
            </div>

            <div className="rounded-2xl border border-green-200 bg-green-100/60 px-4 py-3 text-sm">
              <b className="text-ink">Active Collectors:</b>{' '}
              <span className="text-ink">{withJobs}/{collectors.length} on a job</span>
              <span className="text-muted"> • {unassigned.length} {unassigned.length === 1 ? 'report is' : 'reports are'} waiting for a collector</span>
            </div>

            <Analytics reports={reports} />
          </>
        )}

        {loaded && page === 'reports' && (
          <>
            <div className="relative">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
              <input className="field !pl-11" placeholder="Search address, notes or reporter" aria-label="Search reports"
                value={q} onChange={(e) => setQ(e.target.value)} />
            </div>

            <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
              {FILTERS.map(([k, label, fn]) => (
                <button key={k} type="button" aria-pressed={fStatus === k} onClick={() => setFStatus(k)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3.5 min-h-[36px] text-sm font-semibold border ${fStatus === k ? 'bg-forest text-white border-forest' : 'bg-white text-ink border-line'}`}>
                  {label} ({reports.filter(fn).length})
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <button type="button" onClick={() => setMore(!more)} className="text-sm font-semibold text-green-800 flex items-center gap-1.5 min-h-[40px]">
                <SlidersHorizontal size={16} /> {more ? 'Hide filters' : 'More filters'}
              </button>
              <button type="button" onClick={() => exportCsv(reports, nameOf)} className="text-sm font-semibold text-green-800 flex items-center gap-1.5 min-h-[40px]">
                <Download size={16} /> Export CSV
              </button>
            </div>

            {more && (
              <div className="grid grid-cols-2 gap-2">
                <select className="field" aria-label="Waste type" value={fType} onChange={(e) => setFType(e.target.value)}>
                  <option value="">All types</option>
                  {types.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <select className="field" aria-label="Collector" value={fCol} onChange={(e) => setFCol(e.target.value)}>
                  <option value="">All collectors</option>
                  <option value="none">Unassigned</option>
                  {collectors.map((c) => <option key={c.id} value={c.id}>{c.name || 'Collector'}</option>)}
                </select>
              </div>
            )}

            <p className="text-xs text-muted">Showing {shown.length} of {reports.length}</p>
            {reports.length === 0 && <Empty title="No reports yet" text="New resident reports will appear here." />}
            {reports.length > 0 && shown.length === 0 && <Empty title="No matches" text="Try a different filter or search." />}
            <div className="grid gap-3 lg:grid-cols-2">
              {shown.map((r) => <ReportRow key={r.id} r={r} who={who} onOpen={() => setSheetId(r.id)} />)}
            </div>
          </>
        )}

        {loaded && page === 'collectors' && (
          <>
            {perf.length === 0 && <Empty title="No collectors yet" text="Set someone's role to collector in Users / Staff." />}
            {perf.map((p) => (
              <div key={p.id} className="bg-white border border-line rounded-2xl p-3">
                <div className="flex items-center gap-3">
                  <Avatar name={p.name} url={p.avatar} size={44} />
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-bold text-ink truncate">{p.name}</p>
                    <p className="text-xs text-muted">{p.open > 0 ? `On a job • ${p.open} open` : 'Available'}</p>
                  </div>
                  {p.phone && (
                    <a href={`tel:${p.phone}`} aria-label={`Call ${p.name}`} className="btn-icon"><Phone size={18} /></a>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-2 text-center mt-3">
                  {[['Open', p.open], ['Done', p.done], ['Rating', p.rating], ['Avg h', p.avg]].map(([l, v]) => (
                    <div key={l} className="rounded-xl bg-green-100/50 py-2">
                      <p className="font-display font-extrabold text-ink num">{v}</p>
                      <p className="text-[11px] text-muted">{l}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      {sheetEl}
    </div>
  )
}
