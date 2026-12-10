import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

// Shared bottom sheet. Swipe the handle down, press Escape or tap outside to close.
export default function Sheet({ title, onClose, children }) {
  const [dy, setDy] = useState(0)
  const startY = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => { if (closeRef.current) closeRef.current.focus() }, [])
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])

  const down = (e) => { startY.current = e.touches[0].clientY }
  const move = (e) => { if (startY.current != null) setDy(Math.max(0, e.touches[0].clientY - startY.current)) }
  const up = () => { if (dy > 80) onClose(); setDy(0); startY.current = null }

  return createPortal(
    <div className="fixed inset-0" style={{ zIndex: 2500 }} role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="slide-card absolute bottom-0 inset-x-0 mx-auto max-w-md lg:max-w-lg bg-white rounded-t-[20px] overflow-y-auto"
        style={{
          maxHeight: '88dvh',
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
          transform: dy ? `translateY(${dy}px)` : undefined,
          transition: dy ? 'none' : 'transform .2s ease',
        }}>
        <div onTouchStart={down} onTouchMove={move} onTouchEnd={up}
          className="sticky top-0 bg-white z-10 px-4 pt-2 pb-1 flex items-center justify-between">
          <span className="absolute left-1/2 -translate-x-1/2 top-2 w-10 h-1 rounded-full bg-gray-300" />
          <h2 className="font-display font-bold text-ink pt-3">{title}</h2>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close"
            className="w-11 h-11 -mr-2 mt-2 flex items-center justify-center text-ink"><X size={22} /></button>
        </div>
        <div className="px-4 pt-1">{children}</div>
      </div>
    </div>,
    document.body
  )
}
