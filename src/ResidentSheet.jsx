import { useState } from 'react'
import { MapContainer, Marker } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { supabase } from './supabaseClient'
import Sheet from './Sheet'
import MapTiles from './MapTiles'
import Timeline from './Timeline'
import BeforeAfter from './BeforeAfter'
import RatingBox from './RatingBox'
import { Badge } from './residentStatus'
import { pinIcon } from './mapStyle'
import { isUrgent } from './priority'
import { fmtPref } from './schedule'
import { ago } from './time'
import { buzz } from './haptic'

const REASONS = ['Reported by mistake', 'Already cleared', 'Wrong location', 'Other']

function Info({ label, children }) {
  if (!children) return null
  return (
    <div className="flex justify-between gap-4 text-sm py-2.5 border-b border-line last:border-0">
      <span className="text-muted shrink-0">{label}</span>
      <span className="text-ink text-right">{children}</span>
    </div>
  )
}

export default function ResidentSheet({ r, reload, onClose }) {
  const [cancelling, setCancelling] = useState(false)
  const [sel, setSel] = useState(REASONS[0])
  const [other, setOther] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const confirmCancel = async () => {
    const reason = sel === 'Other' ? other.trim() : sel
    if (!reason) return setErr('Please write a reason.')
    if (busy) return
    setBusy(true); setErr('')
    const { error } = await supabase.rpc('cancel_report', { p_id: r.id, p_reason: reason })
    setBusy(false)
    if (error) setErr(error.message)
    else { buzz(); setCancelling(false); reload() }
  }

  const urgent = isUrgent(r)

  return (
    <Sheet title="Report details" onClose={onClose}>
      <div className="space-y-4">
        {r.status === 'collected' && r.proof_url
          ? <BeforeAfter r={r} />
          : r.photo_url && <img src={r.photo_url} alt="Waste" className="w-full h-48 object-cover rounded-2xl" />}

        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-lg font-bold text-ink leading-snug">
              {r.waste_type}{r.quantity && <span className="font-sans font-medium text-muted"> · {r.quantity}</span>}
            </p>
            {urgent && <span className="inline-block mt-1 text-[11px] font-semibold bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full">Urgent</span>}
          </div>
          <Badge status={r.status} />
        </div>

        {r.status === 'rejected' && (
          <p className="rounded-xl bg-red-50 text-red-800 text-sm px-3 py-2.5">Rejected: {r.rejection_reason}</p>
        )}
        {r.status === 'cancelled' && (
          <p className="rounded-xl bg-gray-100 text-gray-700 text-sm px-3 py-2.5">You cancelled this report: {r.cancel_reason}</p>
        )}

        <div className="bg-white border border-line rounded-2xl px-4">
          <Info label="Location">{r.address}</Info>
          <Info label="Notes">{r.description}</Info>
          <Info label="Preferred">{fmtPref(r)}</Info>
          <Info label="Reported">{ago(r.created_at)}</Info>
        </div>

        <div className="h-36 rounded-2xl overflow-hidden border border-line">
          <MapContainer center={[r.lat, r.lng]} zoom={16} maxZoom={19} className="h-full w-full"
            dragging={false} touchZoom={false} doubleClickZoom={false} scrollWheelZoom={false}
            zoomControl={false} boxZoom={false} keyboard={false}>
            <MapTiles />
            <Marker position={[r.lat, r.lng]} icon={pinIcon('#118542')} interactive={false} />
          </MapContainer>
        </div>

        {!['rejected', 'cancelled'].includes(r.status) && (
          <div className="bg-white border border-line rounded-2xl p-4"><Timeline r={r} /></div>
        )}

        {r.status === 'collected' && <RatingBox r={r} onDone={reload} />}

        {['pending', 'approved'].includes(r.status) && !cancelling && (
          <button type="button" onClick={() => { setCancelling(true); setErr('') }} className="btn btn-danger btn-block">
            Cancel this report
          </button>
        )}

        {cancelling && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-ink">Why are you cancelling?</p>
            <select className="field" aria-label="Reason" value={sel} onChange={(e) => setSel(e.target.value)}>
              {REASONS.map((x) => <option key={x}>{x}</option>)}
            </select>
            {sel === 'Other' && (
              <input className="field" aria-label="Your reason" placeholder="Write your reason" maxLength={200}
                value={other} onChange={(e) => setOther(e.target.value)} />
            )}
            <div className="flex gap-2">
              <button type="button" onClick={confirmCancel} disabled={busy} className="btn btn-primary flex-1 !bg-red-700">
                {busy ? 'Cancelling' : 'Confirm cancel'}
              </button>
              <button type="button" onClick={() => { setCancelling(false); setErr('') }} disabled={busy} className="btn btn-outline">
                Keep report
              </button>
            </div>
          </div>
        )}

        {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
      </div>
    </Sheet>
  )
}
