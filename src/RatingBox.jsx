import { useState } from 'react'
import { Star, Loader2 } from 'lucide-react'
import { supabase } from './supabaseClient'
import { buzz } from './haptic'

export default function RatingBox({ r, onDone }) {
  const [stars, setStars] = useState(0)
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  if (r.rating) {
    return (
      <div className="text-sm space-y-0.5">
        <p className="text-muted">Your rating: <b className="text-ink">{r.rating} of 5</b></p>
        {r.rating_comment && <p className="text-ink">&ldquo;{r.rating_comment}&rdquo;</p>}
      </div>
    )
  }

  const send = async () => {
    if (!stars || busy) return
    setBusy(true); setErr('')
    const { error } = await supabase.rpc('rate_report', {
      p_id: r.id, p_rating: stars, p_comment: comment.trim() || null,
    })
    setBusy(false)
    if (error) setErr(error.message); else { buzz(); onDone() }
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted">Rate this service</p>
      <div className="flex" role="radiogroup" aria-label="Star rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={stars === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setStars(n)} className="p-2.5 text-amber-600">
            <Star size={24} fill={n <= stars ? 'currentColor' : 'none'} />
          </button>
        ))}
      </div>
      {stars > 0 && (
        <>
          <textarea className="field" rows={2} maxLength={300} aria-label="Comment (optional)"
            placeholder="Add a comment (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
          {err && <p role="alert" className="text-xs text-red-700">{err}</p>}
          <button type="button" onClick={send} disabled={busy} className="btn btn-primary btn-block">
            {busy && <Loader2 size={18} className="animate-spin" />}{busy ? 'Sending' : 'Send rating'}
          </button>
        </>
      )}
    </div>
  )
}
