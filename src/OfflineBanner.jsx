import { useEffect, useState } from 'react'
import { WifiOff, Wifi } from 'lucide-react'

export default function OfflineBanner() {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine)
  const [back, setBack] = useState(false)

  useEffect(() => {
    let t
    const on = () => { setOnline(true); setBack(true); t = setTimeout(() => setBack(false), 2500) }
    const off = () => { setOnline(false); setBack(false) }
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
      clearTimeout(t)
    }
  }, [])

  if (online && !back) return null

  return (
    <div role="status"
      className={`fixed inset-x-0 flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold ${online ? 'bg-green-700 text-white' : 'bg-amber-100 text-amber-900'}`}
      style={{ top: 'calc(var(--hdr-h) + env(safe-area-inset-top, 0px))', zIndex: 1500 }}>
      {online ? <Wifi size={16} /> : <WifiOff size={16} />}
      {online ? 'Back online' : 'You are offline. Changes will not save until you reconnect.'}
    </div>
  )
}
