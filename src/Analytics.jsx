import { useState } from 'react'
import { FileText, CheckCircle2, Clock, Star } from 'lucide-react'

const COLORS = ['#0B6B34', '#2DA562', '#5BC389', '#F5B335', '#3B82F6', '#0D9488', '#7C3AED', '#DC2626', '#64748B']
const fmt = (d) => d.toLocaleDateString('en', { day: 'numeric', month: 'short' })

function Tile({ icon: Icon, label, value }) {
  return (
    <div className="bg-white border border-line rounded-2xl py-3 px-1 text-center">
      <span className="tile-icon mx-auto"><Icon size={18} /></span>
      <p className="font-display text-xl font-extrabold text-ink num mt-1.5 leading-none">{value}</p>
      <p className="text-[11px] text-muted mt-1 leading-tight">{label}</p>
    </div>
  )
}

function Donut({ data, total }) {
  let acc = 0
  return (
    <div className="flex items-center gap-4">
      <div className="relative w-32 h-32 shrink-0">
        <svg viewBox="0 0 42 42" className="w-full h-full -rotate-90" role="img" aria-label="Waste by type">
          <circle cx="21" cy="21" r="15.915" fill="none" stroke="#eef2ee" strokeWidth="6" />
          {data.map(([t, n], i) => {
            const p = (n / total) * 100
            const el = (
              <circle key={t} cx="21" cy="21" r="15.915" fill="none" stroke={COLORS[i % COLORS.length]}
                strokeWidth="6" strokeDasharray={`${p} ${100 - p}`} strokeDashoffset={-acc} />
            )
            acc += p
            return el
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl font-extrabold text-ink num">{total}</span>
          <span className="text-[10px] text-muted">reports</span>
        </div>
      </div>
      <div className="flex-1 space-y-1.5 min-w-0">
        {data.map(([t, n], i) => (
          <div key={t} className="flex items-center gap-2 text-xs">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
            <span className="flex-1 truncate text-ink">{t}</span>
            <span className="text-muted num">{Math.round((n / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Trend({ reports, days }) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const pts = [...Array(days)].map((_, i) => {
    const d = new Date(today)
    d.setDate(d.getDate() - (days - 1 - i))
    const e = new Date(d)
    e.setDate(e.getDate() + 1)
    return { d, n: reports.filter((r) => { const t = new Date(r.created_at); return t >= d && t < e }).length }
  })
  const max = Math.max(1, ...pts.map((p) => p.n))
  const sum = pts.reduce((a, p) => a + p.n, 0)
  const W = 300, H = 90, P = 8
  const x = (i) => P + (i / (days - 1)) * (W - 2 * P)
  const y = (n) => H - P - (n / max) * (H - 2 * P - 8)
  const line = pts.map((p, i) => `${x(i)},${y(p.n)}`).join(' ')

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-24" role="img" aria-label="Reports over time">
        <polygon points={`${P},${H - P} ${line} ${W - P},${H - P}`} fill="#DDF1E4" />
        <polyline points={line} fill="none" stroke="#118542" strokeWidth="2" strokeLinejoin="round" />
        {days <= 14 && pts.map((p, i) => <circle key={i} cx={x(i)} cy={y(p.n)} r="2.5" fill="#118542" />)}
        <text x="2" y="8" fontSize="8" fill="#5B6B63">{max}</text>
      </svg>
      <div className="flex justify-between text-[10px] text-muted">
        <span>{fmt(pts[0].d)}</span>
        <span>{fmt(pts[Math.floor(days / 2)].d)}</span>
        <span>{fmt(pts[days - 1].d)}</span>
      </div>
      <p className="text-xs text-muted mt-1">{sum} new report{sum === 1 ? '' : 's'} in the last {days} days</p>
    </div>
  )
}

export default function Analytics({ reports }) {
  const [days, setDays] = useState(14)
  const list = reports.filter((r) => r.status !== 'cancelled')
  const total = list.length
  const collected = list.filter((r) => r.status === 'collected')
  const rate = total ? Math.round((collected.length / total) * 100) : 0

  const hrs = collected.filter((r) => r.collected_at).map((r) => (new Date(r.collected_at) - new Date(r.created_at)) / 36e5)
  const avg = hrs.length ? (hrs.reduce((a, b) => a + b, 0) / hrs.length).toFixed(1) : '-'
  const rs = list.filter((r) => r.rating)
  const avgR = rs.length ? (rs.reduce((a, r) => a + r.rating, 0) / rs.length).toFixed(1) : '-'

  const by = {}
  list.forEach((r) => { by[r.waste_type] = (by[r.waste_type] || 0) + 1 })
  const types = Object.entries(by).sort((a, b) => b[1] - a[1])

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        <Tile icon={FileText} label="Reports" value={total} />
        <Tile icon={CheckCircle2} label="Collected" value={rate + '%'} />
        <Tile icon={Clock} label="Avg hours" value={avg} />
        <Tile icon={Star} label={`Rating (${rs.length})`} value={avgR} />
      </div>

      <div className="bg-white border border-line rounded-2xl p-4">
        <h2 className="font-display font-bold text-ink mb-3">Waste by type</h2>
        {types.length === 0
          ? <p className="text-xs text-muted">No data yet.</p>
          : <Donut data={types} total={total} />}
      </div>

      <div className="bg-white border border-line rounded-2xl p-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display font-bold text-ink">Reports overview</h2>
          <div className="flex gap-1">
            {[7, 14, 30].map((d) => (
              <button key={d} type="button" onClick={() => setDays(d)} aria-pressed={days === d}
                className={`text-xs font-semibold px-2.5 min-h-[32px] rounded-full ${days === d ? 'bg-green-700 text-white' : 'bg-gray-100 text-muted'}`}>
                {d}d
              </button>
            ))}
          </div>
        </div>
        <Trend reports={list} days={days} />
      </div>
    </div>
  )
}
