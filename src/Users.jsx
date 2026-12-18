import { useEffect, useState, useCallback } from 'react'
import { Phone, Search, Users as UsersIcon, Truck, ShieldCheck } from 'lucide-react'
import { supabase } from './supabaseClient'
import { Skeleton } from './Skeleton'
import Avatar from './Avatar'
import Hero, { StatRow } from './Hero'

const ROLE = {
  citizen: 'bg-green-100 text-green-800',
  collector: 'bg-blue-50 text-blue-800',
  admin: 'bg-amber-50 text-amber-800',
}

export default function Users() {
  const [users, setUsers] = useState([])
  const [me, setMe] = useState(null)
  const [loaded, setLoaded] = useState(false)
  const [err, setErr] = useState('')
  const [q, setQ] = useState('')

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('profiles')
      .select('id,name,role,phone,avatar_url,created_at').order('created_at', { ascending: false })
    if (error) setErr(error.message); else { setErr(''); setUsers(data || []) }
    setLoaded(true)
  }, [])

  useEffect(() => {
    load()
    supabase.auth.getUser().then(({ data }) => setMe(data.user?.id))
  }, [load])

  const setRole = async (id, role) => {
    setErr('')
    const { error } = await supabase.from('profiles').update({ role }).eq('id', id)
    if (error) setErr(error.message)
    load()
  }

  const term = q.trim().toLowerCase()
  const shown = users.filter((u) =>
    !term || (u.name || '').toLowerCase().includes(term) || (u.phone || '').includes(term.replace(/\s/g, ''))
  )
  const count = (r) => users.filter((u) => u.role === r).length
  const noPhone = users.filter((u) => !u.phone).length

  return (
    <div className="max-w-md lg:max-w-3xl mx-auto">
      <Hero kind="grid" bleed>
        <h1 className="text-[26px] leading-tight font-extrabold">Users</h1>
        <p className="text-sm text-white/80 mt-1 max-w-[15rem]">Manage residents, collectors and admins.</p>
      </Hero>
      <StatRow items={[
        { icon: UsersIcon, label: 'Residents', value: count('citizen') },
        { icon: Truck, label: 'Collectors', value: count('collector') },
        { icon: ShieldCheck, label: 'Admins', value: count('admin') },
      ]} />

      <div className="space-y-3 pt-4 pb-4">
        <div className="relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
          <input className="field !pl-11" aria-label="Search users" placeholder="Search by name or phone"
            value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <p className="text-xs text-muted">
          Change a role here. The person must log out and back in to see their new screens.
          {noPhone > 0 && ` ${noPhone} of ${users.length} users have not added a phone number.`}
        </p>

        {err && (
          <div role="alert" className="bg-red-50 text-red-800 rounded-xl px-3 py-2.5 text-sm flex items-center justify-between gap-3">
            <span>{err}</span>
            <button type="button" onClick={load} className="font-semibold underline shrink-0">Try again</button>
          </div>
        )}
        {!loaded && <Skeleton rows={3} />}

        {shown.map((u) => (
          <div key={u.id} className="bg-white border border-line rounded-2xl p-3 flex items-center gap-3">
            <Avatar name={u.name} url={u.avatar_url} size={46} />
            <div className="min-w-0 flex-1">
              <p className="font-display font-bold text-sm truncate text-ink">{u.name || 'No name'}{u.id === me && ' (you)'}</p>
              {u.phone
                ? <a href={`tel:${u.phone}`} className="text-xs text-green-800 flex items-center gap-1"><Phone size={12} /> {u.phone}</a>
                : <p className="text-xs text-amber-800">No phone number</p>}
              <p className="text-xs text-muted">
                Joined {new Date(u.created_at).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
            <select className={`field !w-auto !min-h-[40px] !py-1.5 !pl-3 !pr-2 !rounded-full !border-0 text-sm font-semibold ${ROLE[u.role] || ''}`}
              aria-label={`Role for ${u.name || 'user'}`} value={u.role} disabled={u.id === me}
              onChange={(e) => setRole(u.id, e.target.value)}>
              <option value="citizen">Resident</option>
              <option value="collector">Collector</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        ))}
        {loaded && shown.length === 0 && <p className="text-sm text-muted">No users found.</p>}
      </div>
    </div>
  )
}
