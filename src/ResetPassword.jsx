import { useState } from 'react'
import { Lock, Loader2, AlertCircle } from 'lucide-react'
import { supabase } from './supabaseClient'
import AuthHero from './AuthHero'

export default function ResetPassword({ onDone }) {
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    setBusy(true); setMsg('')
    const { error } = await supabase.auth.updateUser({ password: pw })
    setBusy(false)
    if (error) return setMsg(error.message)
    onDone()
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-forest">
      <AuthHero title="Set a new password" text="Choose a password you have not used here before." />
      <div className="flex-1 bg-green-50 -mt-7 rounded-t-[28px] relative z-10 px-6 pt-6">
        <form onSubmit={submit} className="max-w-sm mx-auto space-y-4">
          <div>
            <label htmlFor="np" className="block text-[13px] font-semibold text-ink mb-1.5">New password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
              <input id="np" className="field !pl-11" type="password" placeholder="At least 6 characters"
                minLength={6} required value={pw} onChange={(e) => setPw(e.target.value)} />
            </div>
          </div>
          {msg && (
            <div role="alert" className="flex gap-2 rounded-xl px-3 py-2.5 text-sm bg-red-50 text-red-800">
              <AlertCircle size={16} className="mt-0.5 shrink-0" /><span>{msg}</span>
            </div>
          )}
          <button disabled={busy} className="btn btn-pill btn-primary btn-block">
            {busy && <Loader2 size={18} className="animate-spin" />}{busy ? 'Saving' : 'Save password'}
          </button>
        </form>
      </div>
    </div>
  )
}
