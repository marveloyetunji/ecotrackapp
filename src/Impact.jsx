import { BarChart3, Home, Package, Wine, FileText, Leaf, Cpu, Hammer, ShieldAlert, Box } from 'lucide-react'

const ICON = {
  Household: Home, Plastic: Package, Glass: Wine, Paper: FileText, Organic: Leaf,
  Electronic: Cpu, Construction: Hammer, Hazardous: ShieldAlert, Other: Box,
}

export default function Impact({ reports }) {
  if (reports.length === 0) return null
  const by = {}
  reports.forEach((r) => {
    const t = by[r.waste_type] || (by[r.waste_type] = { n: 0, done: 0 })
    t.n++
    if (r.status === 'collected') t.done++
  })
  const rows = Object.entries(by).sort((a, b) => b[1].n - a[1].n)
  const max = Math.max(...rows.map((r) => r[1].n))
  const done = reports.filter((r) => r.status === 'collected').length

  return (
    <div className="bg-white border border-line rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-bold text-ink flex items-center gap-2">
          <span className="tile-icon !w-8 !h-8 !rounded-lg"><BarChart3 size={16} /></span> Your impact
        </h2>
        <p className="text-xs text-muted">{done} of {reports.length} collected</p>
      </div>
      <div className="mt-3 space-y-3">
        {rows.map(([type, v]) => {
          const Icon = ICON[type] || Box
          return (
            <div key={type} className="flex items-center gap-3">
              <Icon size={18} className="text-green-700 shrink-0" />
              <span className="w-[72px] text-sm text-ink truncate">{type}</span>
              <div className="flex-1 h-2.5 bg-green-100 rounded-full overflow-hidden">
                <div className="h-2.5 bg-green-700 rounded-full" style={{ width: (v.done / max) * 100 + '%' }} />
              </div>
              <span className="w-9 text-right text-xs text-muted num">{v.done}/{v.n}</span>
            </div>
          )
        })}
      </div>
      <p className="text-[11px] text-muted mt-3">Dark bar: collected. Light bar: all reports of that type.</p>
    </div>
  )
}
