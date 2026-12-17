import { useEffect, useState, useCallback } from 'react'
import { supabase } from './supabaseClient'

export default function UnreadBadge({ userId }) {
  const [n, setN] = useState(0)

  const load = useCallback(async () => {
    const { count } = await supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('read', false)
    setN(count || 0)
  }, [])

  useEffect(() => {
    load()
    const ch = supabase
      .channel('nav-unread-' + userId)
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        load)
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [userId, load])

  if (!n) return null
  return <span className="nav-badge" aria-label={`${n} unread`}>{n > 99 ? '99+' : n}</span>
}
