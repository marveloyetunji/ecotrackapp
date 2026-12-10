import Logo from './Logo'
import Illustration from './Illustration'

export function Skeleton({ rows = 3 }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="bg-white border border-line rounded-2xl p-3 flex gap-3" aria-hidden="true">
          <div className="skel w-14 h-14 rounded-xl shrink-0" />
          <div className="flex-1 space-y-2 py-1">
            <div className="skel h-3.5 rounded w-1/2" />
            <div className="skel h-3 rounded w-3/4" />
            <div className="skel h-2.5 rounded w-1/3" />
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

export function Splash() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white">
      <Logo size={56} dark />
      <p className="mt-3 font-bold text-gray-900 tracking-wide">EcoTrack</p>
    </div>
  )
}
