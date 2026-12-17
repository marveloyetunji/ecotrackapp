import { useState } from 'react'
import { MapPin, Camera, Play, Check, Loader2 } from 'lucide-react'
import { supabase } from './supabaseClient'
import { compressImage } from './compressImage'
import { distKm, fmtKm, getPos } from './geo'
import { buzz } from './haptic'

const REASONS = ['Too far from my area', 'Vehicle not available', 'Unsafe or hazardous site', 'Other']

export default function JobActions({ j, onChanged }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [declining, setDeclining] = useState(false)
  const [sel, setSel] = useState(REASONS[0])
  const [other, setOther] = useState('')

  const accept = async () => {
    if (busy) return
    setBusy(true); setErr('')
    const { error } = await supabase.rpc('accept_job', { p_id: j.id })
    setBusy(false)
    if (error) setErr(error.message); else { buzz(); onChanged() }
  }

  const decline = async () => {
    const reason = sel === 'Other' ? other.trim() : sel
    if (!reason) return setErr('Please write a reason.')
    if (busy) return
    setBusy(true); setErr('')
    const { error } = await supabase.rpc('decline_job', { p_id: j.id, p_reason: reason })
    setBusy(false)
    if (error) setErr(error.message); else { setDeclining(false); onChanged() }
  }

  const start = async () => {
    if (busy) return
    setBusy(true); setErr('')
    const { error } = await supabase.from('reports').update({ status: 'in_progress' }).eq('id', j.id)
    setBusy(false)
    if (error) setErr(error.message); else { buzz(); onChanged() }
  }

  const finish = async (file) => {
    if (!file || busy) return
    setBusy(true); setErr('')
    try {
      const here = await getPos()
      const dist = distKm(here.lat, here.lng, j.lat, j.lng)
      if (dist > 0.1 + Math.min(here.acc, 100) / 1000) {
        throw new Error('You are ' + fmtKm(dist) + ' from this report. Move within 100 m to mark it collected.')
      }
      const { data: u } = await supabase.auth.getUser()
      const path = `${u.user.id}/proof-${Date.now()}.jpg`
      const { error: upErr } = await supabase.storage
        .from('waste-photos')
        .upload(path, await compressImage(file), { contentType: 'image/jpeg' })
      if (upErr) throw upErr
      const proof_url = supabase.storage.from('waste-photos').getPublicUrl(path).data.publicUrl
      const { error } = await supabase.from('reports').update({ status: 'collected', proof_url }).eq('id', j.id)
      if (error) throw error
      buzz([60, 40, 60])
      onChanged()
    } catch (e) {
      setErr(e.message || 'Could not complete. Check your connection and try again.')
    }
    setBusy(false)
  }

  if (j.status === 'collected') return null

  const waiting = j.status === 'assigned' && !j.accepted_at
  const spin = <Loader2 size={20} className="animate-spin" />

  let primary = null
  if (waiting) {
    primary = (
      <button type="button" onClick={accept} disabled={busy} className="btn btn-forest btn-lg">
        {busy ? spin : <Check size={20} />}<span>Accept Job</span>
      </button>
    )
  } else if (j.status === 'assigned') {
    primary = (
      <button type="button" onClick={start} disabled={busy} className="btn btn-forest btn-lg">
        {busy ? spin : <Play size={20} />}<span>Start Collection</span>
      </button>
    )
  } else if (j.status === 'in_progress') {
    primary = (
      <label className={`btn btn-forest btn-lg ${busy ? 'opacity-60 pointer-events-none' : ''}`}>
        {busy ? spin : <Camera size={20} />}<span>{busy ? 'Uploading' : 'Arrived & Mark Collected'}</span>
        <input type="file" accept="image/*" capture="environment" className="hidden" disabled={busy}
          onChange={(e) => { finish(e.target.files[0]); e.target.value = '' }} />
      </label>
    )
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-3">
        <a href={`https://www.google.com/maps/dir/?api=1&destination=${j.lat},${j.lng}`}
          target="_blank" rel="noreferrer" className="btn btn-mint btn-lg">
          <MapPin size={20} /><span>View Navigation (GPS)</span>
        </a>
        {primary}
      </div>

      {waiting && !declining && (
        <>
          <p className="text-xs text-muted text-center">New job. Accept it to start, or decline with a reason.</p>
          <button type="button" disabled={busy} onClick={() => { setDeclining(true); setErr('') }}
            className="w-full text-center text-sm font-semibold text-red-700 min-h-[44px]">Decline this job</button>
        </>
      )}
      {j.status === 'in_progress' && <p className="text-xs text-muted text-center">You need to be within 100 m of the spot to complete.</p>}

      {waiting && declining && (
        <div className="space-y-2 pt-1">
          <p className="text-xs font-semibold text-ink">Why are you declining?</p>
          <select className="field" aria-label="Reason" value={sel} onChange={(e) => setSel(e.target.value)}>
            {REASONS.map((x) => <option key={x}>{x}</option>)}
          </select>
          {sel === 'Other' && (
            <input className="field" aria-label="Your reason" placeholder="Write your reason" maxLength={200}
              value={other} onChange={(e) => setOther(e.target.value)} />
          )}
          <div className="flex gap-2">
            <button type="button" onClick={decline} disabled={busy} className="btn btn-primary flex-1 !bg-red-700">
              {busy && spin} Confirm decline
            </button>
            <button type="button" onClick={() => { setDeclining(false); setErr('') }} disabled={busy} className="btn btn-outline">Back</button>
          </div>
        </div>
      )}

      {err && <p role="alert" className="text-xs text-red-700">{err}</p>}
    </div>
  )
}
