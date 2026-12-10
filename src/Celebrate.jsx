import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Award } from 'lucide-react'
import { confetti } from './confetti'
import { buzz } from './haptic'

export default function Celebrate({ level, onClose }) {
  useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduce) confetti()
    buzz([60, 40, 60])
  }, [])

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="New level reached"
      className="fixed inset-0 flex items-center justify-center px-6" style={{ zIndex: 2800 }}>
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="success-pop relative bg-white rounded-3xl p-6 text-center w-full max-w-sm">
        <div className="mx-auto w-20 h-20 rounded-full bg-forest text-sun flex items-center justify-center"><Award size={40} /></div>
        <p className="mt-4 text-xs font-bold uppercase tracking-wide text-green-800">New level</p>
        <h2 className="font-display text-2xl font-extrabold text-ink">{level}</h2>
        <p className="text-sm text-muted mt-1">Thank you for reporting waste in your area.</p>
        <button type="button" onClick={onClose} className="btn btn-primary btn-block mt-5">Keep going</button>
      </div>
    </div>,
    document.body
  )
}
