import { useEffect, useState, useCallback } from 'react'
import { CheckCheck, BellOff, Bell, CheckCircle2, Briefcase, Star, XCircle } from 'lucide-react'
import { supabase } from './supabaseClient'
import { Skeleton } from './Skeleton'
import { ago } from './time'

function kindOf(title) {
  const s = (title || '').toLowerCase()
  if (s.includes('complet') || s.includes('collected')) return ['updates', CheckCircle2, 'bg-green-100 text-green-800']
  if (s.includes('assign') || s.includes('accepted') || s.includes('declined')) return ['assign', Briefcase, 'bg-blue-50 text-blue-700']
  if (s.includes('feedback') || s.includes('rating')) return ['updates', Star, 'bg-amber-50 text-amber-700']
  if (s.includes('reject') || s.includes('cancel')) return ['updates', XCircle, 'bg-red-50 text-red-700']
  return ['updates', Bell, 'bg-teal-50 text-teal-700']
}

const TABS = [['all', 'All'], ['assign', 'Assignments'], ['updates', 'Updates']]

export default function Notifications({ userId }) {
  const [items, setItems] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [err, setErr] = useState('')
  const [tab, setTab] = useState('all')

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('notifications').select('*')
      .order('created_at', { ascending: false }).limit(50)
    if (error) setErr(error.message)
    else { setErr(''); setItems(data || []) }
    setLoaded(true)
  }, [])

  useEffect(() => {
    load()
    const ch = supabase
      .channel('notif-list-' + userId)
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        load)
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [userId, load])

  const markOne = async (id) => {
    setItems((l) => l.map((x) => (x.id === id ? { ...x, read: true } : x)))
    const { error } = await supabase.from('notifications').update({ read: true }).eq('id', id)
    if (error) { setErr(error.message); load() }
  }

  const markAll = async () => {
    setItems((l) => l.map((x) => ({ ...x, read: true })))
    const { error } = await supabase.from('notifications').update({ read: true }).eq('read', false)
    if (error) { setErr(error.message); load() }
  }

  const unread = items.filter((x) => !x.read).length
  const shown = items.filter((x) => tab === 'all' || kindOf(x.title)[0] === tab)

  return (
    <div className="max-w-md lg:max-w-2xl mx-auto space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-[22px] font-extrabold text-ink">Notifications</h1>
        {unread > 0 && (
          <button type="button" onClick={markAll} className="text-sm font-semibold text-green-800 flex items-center gap-1 min-h-[44px] px-1">
            <CheckCheck size={16} /> Mark all read
          </button>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {TABS.map(([k, label]) => (
          <button key={k} type="button" onClick={() => setTab(k)} aria-pressed={tab === k}
            className={`shrink-0 rounded-full px-4 min-h-[38px] text-sm font-semibold border ${tab === k ? 'bg-forest text-white border-forest' : 'bg-white text-ink border-line'}`}>
            {label}
          </button>
        ))}
      </div>

      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
      {!loaded && <Skeleton rows={3} />}

      {loaded && shown.length === 0 && (
        <div className="bg-white border border-line rounded-2xl p-8 text-center">
          <BellOff size={32} strokeWidth={1.5} className="mx-auto text-muted mb-2" />
          <p className="font-display font-bold text-ink">Nothing here yet</p>
          <p className="text-sm text-muted mt-1">Updates on your reports and jobs will appear here.</p>
        </div>
      )}

      {shown.map((x) => {
        const [, Icon, tone] = kindOf(x.title)
        return (
          <button key={x.id} type="button" onClick={() => !x.read && markOne(x.id)}
            className={`card-press w-full text-left rounded-2xl border p-3 flex gap-3 ${x.read ? 'bg-white border-line' : 'bg-green-100/60 border-green-200'}`}>
            <span className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${tone}`}><Icon size={20} /></span>
            <div className="flex-1 min-w-0 text-sm">
              <p className="font-display font-bold text-ink">{x.title}</p>
              {x.body && <p className="text-muted">{x.body}</p>}
              <p className="text-xs text-muted mt-1">{ago(x.created_at)}</p>
            </div>
            {!x.read && <span className="mt-1.5 w-2.5 h-2.5 rounded-full bg-green-700 shrink-0" aria-label="Unread" />}
          </button>
        )
      })}
    </div>
  )
}
