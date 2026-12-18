import Logo from './Logo'
import Illustration from './Illustration'

export function Skeleton({ rows = 3 }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="bg-white border border-line rounded-2xl p-3 flex gap-3" aria-hidden="true">
          <div className="skel bg-[#E8EEE9] w-14 h-14 rounded-xl shrink-0" />
          <div className="flex-1 space-y-2 py-1">
            <div className="skel bg-[#E8EEE9] h-3.5 rounded w-1/2" />
            <div className="skel bg-[#E8EEE9] h-3 rounded w-3/4" />
            <div className="skel bg-[#E8EEE9] h-2.5 rounded w-1/3" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function Empty({ title, text, action }) {
  return (
    <div className="bg-white border border-line rounded-2xl p-6 text-center">
      <Illustration />
      <p className="font-display font-bold text-ink mt-2">{title}</p>
      <p className="text-sm text-muted mt-1">{text}</p>
      {action && (
        <button type="button" onClick={action.onClick} className="btn btn-primary mt-4 px-6">{action.label}</button>
      )}
    </div>
  )
}

// While the app loads: the outline of the app, not a logo screen
export function Splash() {
  const block = 'skel bg-[#E8EEE9] rounded-2xl'
  return (
    <div className="app-shell" role="status" aria-label="Loading EcoTrack">
      <header className="app-header">
        <Logo size={28} />
        <span className="font-display font-extrabold text-[17px] tracking-tight">EcoTrack</span>
      </header>
      <main className="app-main" aria-hidden="true">
        <div className="max-w-md mx-auto space-y-4">
          <div className={`${block} h-28`} />
          <div className="grid grid-cols-3 gap-3">
            <div className={`${block} h-24`} />
            <div className={`${block} h-24`} />
            <div className={`${block} h-24`} />
          </div>
          <div className={`${block} h-16`} />
          <div className={`${block} h-44`} />
        </div>
      </main>
      <nav className="app-nav" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="flex-1 flex items-center justify-center" style={{ height: 'var(--nav-h)' }}>
            <span className="skel bg-[#E8EEE9] w-8 h-8 rounded-full" />
          </span>
        ))}
      </nav>
    </div>
  )
}
