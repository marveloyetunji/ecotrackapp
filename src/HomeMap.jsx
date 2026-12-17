import { useEffect } from 'react'
import { MapContainer, Marker, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { ChevronRight } from 'lucide-react'
import MapTiles from './MapTiles'
import { pinIcon } from './mapStyle'

const HEX = { pending: '#d97706', approved: '#0d9488', assigned: '#2563eb', in_progress: '#ea580c', collected: '#118542' }

function Fit({ pts }) {
  const map = useMap()
  const key = pts.map((p) => p.join(',')).join('|')
  useEffect(() => {
    if (pts.length === 1) map.setView(pts[0], 16)
    else if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [30, 30], maxZoom: 17 })
  }, [key])
  return null
}

export default function HomeMap({ reports, go }) {
  const list = reports.filter((r) => HEX[r.status])
  const progress = reports.filter((r) => ['assigned', 'in_progress'].includes(r.status)).length
  const resolved = reports.filter((r) => r.status === 'collected').length
  const pts = list.map((r) => [r.lat, r.lng])

  return (
    <div className="bg-white border border-line rounded-2xl p-3">
      <h2 className="font-display font-bold text-ink text-[17px] px-1">Local Waste Activity</h2>
      {pts.length > 0 && (
        <div className="h-40 rounded-xl overflow-hidden border border-line mt-2.5">
          <MapContainer center={pts[0]} zoom={15} maxZoom={19} className="h-full w-full"
            dragging={false} touchZoom={false} doubleClickZoom={false} scrollWheelZoom={false}
            zoomControl={false} boxZoom={false} keyboard={false}>
            <MapTiles />
            <Fit pts={pts} />
            {list.map((r) => (
              <Marker key={r.id} position={[r.lat, r.lng]} icon={pinIcon(HEX[r.status])} interactive={false} />
            ))}
          </MapContainer>
        </div>
      )}
      <p className="font-semibold text-ink text-[15px] mt-3 px-1">
        Your reports: {progress} in progress • {resolved} resolved
      </p>
      <button type="button" onClick={() => go('nearby')}
        className="w-full flex items-center justify-between px-1 min-h-[44px] text-left text-sm text-muted">
        <span>See reports near you</span><ChevronRight size={18} />
      </button>
    </div>
  )
}
