import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X, Image as ImageIcon, Loader2 } from 'lucide-react'

export const canLive = () =>
  !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext

// Takes the photo inside the app, so the browser never switches to the camera app
export default function CameraCapture({ onCapture, onClose }) {
  const video = useRef(null)
  const stream = useRef(null)
  const gallery = useRef(null)
  const picking = useRef(false)
  const [ready, setReady] = useState(false)
  const [err, setErr] = useState('')

  const stop = () => {
    if (stream.current) {
      stream.current.getTracks().forEach((t) => t.stop())
      stream.current = null
    }
  }

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        })
        if (!alive) { s.getTracks().forEach((t) => t.stop()); return }
        stream.current = s
        if (video.current) {
          video.current.srcObject = s
          await video.current.play().catch(() => {})
        }
        setReady(true)
      } catch (e) {
        setErr(e && e.name === 'NotAllowedError'
          ? 'Camera access is blocked. Allow it for this site in your browser settings, or choose a photo from your gallery.'
          : 'The camera could not start. Choose a photo from your gallery instead.')
      }
    })()
    const hide = () => {
      if (document.visibilityState === 'hidden' && !picking.current) { stop(); onClose() }
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      alive = false
      document.removeEventListener('visibilitychange', hide)
      stop()
    }
  }, [])

  const snap = () => {
    const v = video.current
    if (!v || !v.videoWidth) return
    const c = document.createElement('canvas')
    c.width = v.videoWidth
    c.height = v.videoHeight
    c.getContext('2d').drawImage(v, 0, 0)
    c.toBlob((b) => {
      if (!b) return setErr('Could not take the photo. Try again.')
      const f = new File([b], 'photo-' + Date.now() + '.jpg', { type: 'image/jpeg' })
      stop()
      onCapture(f)
    }, 'image/jpeg', 0.9)
  }

  const pick = (e) => {
    const f = e.target.files[0]
    e.target.value = ''
    picking.current = false
    if (f) { stop(); onCapture(f) }
  }

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Take a photo"
      className="fixed inset-0 bg-black flex flex-col" style={{ zIndex: 2600 }}>
      <div className="flex items-center px-2" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 8px)' }}>
        <button type="button" onClick={() => { stop(); onClose() }} aria-label="Close camera"
          className="w-12 h-12 flex items-center justify-center text-white"><X size={26} /></button>
      </div>

      <div className="flex-1 min-h-0 relative flex items-center justify-center px-2">
        <video ref={video} playsInline muted autoPlay className="max-h-full max-w-full object-contain" />
        {!ready && !err && <Loader2 size={32} className="animate-spin text-white absolute" />}
        {err && <p role="alert" className="absolute inset-x-6 text-center text-white text-sm">{err}</p>}
      </div>

      <div className="flex items-center justify-around px-6 pt-4"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)' }}>
        <button type="button" aria-label="Choose from gallery"
          onClick={() => { picking.current = true; gallery.current && gallery.current.click() }}
          className="w-14 h-14 rounded-full bg-white/15 text-white flex items-center justify-center">
          <ImageIcon size={24} />
        </button>
        <button type="button" onClick={snap} disabled={!ready} aria-label="Take photo"
          className="w-[76px] h-[76px] rounded-full border-4 border-white flex items-center justify-center disabled:opacity-40">
          <span className="block w-14 h-14 rounded-full bg-white" />
        </button>
        <span className="w-14 h-14" aria-hidden="true" />
      </div>

      <input ref={gallery} type="file" accept="image/*" className="hidden" onChange={pick} />
    </div>,
    document.body
  )
}
