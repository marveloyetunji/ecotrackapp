import { FileText, CheckCircle2, Flame, ShieldAlert, Star, Check } from 'lucide-react'
import Sheet from './Sheet'

export default function EcoSheet({ reports, points, li, pct, levels, onClose }) {
  const live = reports.filter((r) => r.status !== 'cancelled')
  const collected = live.filter((r) => r.status === 'collected')
  const next = levels[li + 1]
  const badges = [
    [FileText, 'First report', live.length >= 1],
    [CheckCircle2, 'First clean-up', collected.length >= 1],
    [Flame, 'Clean streak of 3', collected.length >= 3],
    [ShieldAlert, 'Hazard spotter', live.some((r) => r.waste_type === 'Hazardous')],
    [Star, 'Rater', live.some((r) => r.rating)],
  ]

  return (
    <Sheet title="Eco points" onClose={onClose}>
      <div className="space-y-5 pb-2">
        <div className="rounded-2xl bg-forest hero-contours text-white p-4">
          <p className="text-xs text-white/70">Your eco points</p>
          <p className="font-display text-4xl font-extrabold num leading-tight">{points}</p>
          <p className="text-sm text-white/85">{levels[li][1]}</p>
          <div className="h-1.5 bg-white/20 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-sun rounded-full" style={{ width: pct + '%' }} />
          </div>
          <p className="text-xs text-white/75 mt-1.5">{next ? `${next[0] - points} points to ${next[1]}` : 'Top level reached'}</p>
        </div>

        <div>
          <h3 className="font-display font-bold text-ink mb-2">Levels</h3>
          <ul className="space-y-1">
            {levels.map(([min, name], i) => (
              <li key={name} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${i === li ? 'bg-green-100' : ''}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i <= li ? 'bg-green-700 text-white' : 'bg-gray-200 text-muted'}`}>
                  {i <= li ? <Check size={14} strokeWidth={3} /> : i + 1}
                </span>
                <span className="flex-1 text-sm font-semibold text-ink">{name}</span>
                <span className="text-xs text-muted num">{min} pts</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display font-bold text-ink mb-2">How you earn</h3>
          <div className="bg-white border border-line rounded-2xl divide-y divide-line text-sm">
            {[['Each report you send', '+10'], ['When it is collected', '+20'], ['A photo on the report', '+5']].map(([l, v]) => (
              <div key={l} className="flex items-center justify-between px-4 py-3">
                <span className="text-ink">{l}</span><span className="font-bold text-green-800 num">{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-display font-bold text-ink mb-2">Badges</h3>
          <div className="grid grid-cols-3 gap-2">
            {badges.map(([Icon, label, got]) => (
              <div key={label} className={`rounded-2xl border p-3 text-center ${got ? 'bg-green-100 border-green-200 text-green-800' : 'bg-white border-line text-muted opacity-60'}`}>
                <Icon size={22} className="mx-auto" />
                <p className="text-[11px] font-semibold mt-1.5 leading-tight">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Sheet>
  )
}
