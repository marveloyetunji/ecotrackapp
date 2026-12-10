import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

let show = null
let pending = null

// await ask({ title, text, confirm, danger }) -> true or false
export function ask(opts) {
  return new Promise((resolve) => {
    if (!show) {
      resolve(window.confirm((opts.title ? opts.title + '\n\n' : '') + (opts.text || '')))
      return
    }
    if (pending) pending.resolve(false)
    pending = { ...opts, resolve }
    show(pending)
  })
}

export function ConfirmHost() {
  const [q, setQ] = useState(null)
  const cancelRef = useRef(null)

  useEffect(() => {
    show = setQ
    return () => { show = null }
  }, [])
  useEffect(() => { if (q && cancelRef.current) cancelRef.current.focus() }, [q])

  const finish = (v) => {
    if (!q) return
    q.resolve(v)
    if (pending === q) pending = null
    setQ(null)
  }

  useEffect(() => {
    if (!q) return
    const k = (e) => { if (e.key === 'Escape') finish(false) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [q])

  if (!q) return null

  return createPortal(
    <div role="alertdialog" aria-modal="true" aria-label={q.title}
      className="fixed inset-0 flex items-center justify-center px-6" style={{ zIndex: 2800 }}>
      <div className="absolute inset-0 bg-black/45" onClick={() => finish(false)} />
      <div className="success-pop relative bg-white rounded-2xl p-5 w-full max-w-sm">
        <h2 className="font-display text-lg font-extrabold text-ink">{q.title}</h2>
        {q.text && <p className="text-sm text-muted mt-1.5">{q.text}</p>}
        <div className="flex gap-2 mt-5">
          <button ref={cancelRef} type="button" onClick={() => finish(false)} className="btn btn-outline flex-1">
            {q.cancel || 'Cancel'}
          </button>
          <button type="button" onClick={() => finish(true)}
            className={`btn btn-primary flex-1 ${q.danger ? '!bg-red-700' : ''}`}>
            {q.confirm || 'Confirm'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
