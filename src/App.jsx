import { useEffect, useRef, useState } from 'react'
import { Home, User, Truck, LayoutDashboard, Users as UsersIcon, ClipboardList, Bell as BellIcon, Plus, CalendarDays, Map as MapIcon } from 'lucide-react'
import { supabase } from './supabaseClient'
import Auth from './Auth'
import ResetPassword from './ResetPassword'
import Toaster from './Toaster'
import { ConfirmHost } from './Confirm'
import OfflineBanner from './OfflineBanner'
import InstallBanner from './InstallBanner'
import { Splash } from './Skeleton'
import Logo from './Logo'
import Citizen from './Citizen'
import ReportForm from './ReportForm'
import Admin from './Admin'
import Collector from './Collector'
import Users from './Users'
import Profile from './Profile'
import Bell from './Bell'
import UnreadBadge from './UnreadBadge'
import Notifications from './Notifications'
import NearbyMap from './NearbyMap'
import Schedule from './Schedule'
import Intro from './Intro'
import Welcome from './Welcome'
import { roleLabel } from './roles'

const TABS = {
  citizen: [['home', Home, 'Home'], ['schedule', CalendarDays, 'Schedule'], ['report', Plus, 'Report', true], ['history', ClipboardList, 'Activity/History'], ['profile', User, 'Profile']],
  collector: [['home', Truck, 'Jobs'], ['alerts', BellIcon, 'Alerts'], ['routes', MapIcon, 'Routes & Map'], ['profile', User, 'Profile']],
  admin: [['home', LayoutDashboard, 'Dashboard'], ['users', UsersIcon, 'Users / Staff'], ['livemap', MapIcon, 'Live Map'], ['alerts', BellIcon, 'Alerts'], ['profile', User, 'Profile']],
}
const IND = { citizen: 'dot', collector: 'bar', admin: 'bar' }

export default function App() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [ready, setReady] = useState(false)
  const [recovering, setRecovering] = useState(false)
  const [tab, setTab] = useState('home')
  const [gate, setGate] = useState('welcome')
  const [intro, setIntro] = useState(() => {
    try {
      if (new URLSearchParams(window.location.search).get('intro') === '1') return true
      if (localStorage.getItem('introSeen') === '1') return false
      const signedIn = Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.endsWith('-auth-token'))
      if (signedIn) { localStorage.setItem('introSeen', '1'); return false }
      return true
    } catch (e) { return false }
  })
  const mainRef = useRef(null)

  useEffect(() => {
    let alive = true
    const stored = () => {
      try { return Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.endsWith('-auth-token')) } catch (e) { return false }
    }
    ;(async () => {
      let { data } = await supabase.auth.getSession()
      // a slow or missing network must not look like a logout
      for (let i = 0; alive && !data.session && stored() && i < 8; i++) {
        await new Promise((r) => setTimeout(r, 2500))
        ;({ data } = await supabase.auth.getSession())
      }
      if (!alive) return
      setSession(data.session)
      setReady(true)
    })()
    const { data: sub } = supabase.auth.onAuthStateChange((e, s) => {
      if (e === 'PASSWORD_RECOVERY') setRecovering(true)
      setSession(s)
    })
    return () => { alive = false; sub.subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    if (!session) { setProfile(null); setTab('home'); return }
    supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle()
      .then(({ data }) => setProfile(data))
  }, [session])

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTo(0, 0)
  }, [tab])

  if (intro) {
    return <Intro onDone={() => { try { localStorage.setItem('introSeen', '1') } catch (e) {} setIntro(false) }} />
  }
  if (recovering) return <ResetPassword onDone={() => setRecovering(false)} />
  if (!ready) return <Splash />
  if (!session) {
    return gate === 'welcome'
      ? <Welcome onStart={() => setGate('signup')} onLogin={() => setGate('login')} />
      : <Auth initialMode={gate} onBack={() => setGate('welcome')} />
  }
  if (!profile) return <Splash />

  const role = TABS[profile.role] ? profile.role : 'citizen'

  return (
    <div className="app-shell">
      <header className="app-header">
        <Logo size={28} />
        <span className="font-display font-extrabold text-[17px] tracking-tight">EcoTrack</span>
        <span className="role-chip" data-role={role}>{roleLabel(role)}</span>
        <Bell userId={session.user.id} onOpen={() => setTab('alerts')} />
      </header>

      <Toaster role={role} />
      <ConfirmHost />
      <OfflineBanner />
      <InstallBanner />

      <main id="app-main" ref={mainRef} className="app-main">
        <div key={tab} className="screen-in">
          {role === 'citizen' && tab === 'home' && <Citizen view="home" go={setTab} name={profile.name} />}
          {role === 'citizen' && tab === 'history' && <Citizen view="history" go={setTab} />}
          {role === 'citizen' && tab === 'schedule' && <Schedule />}
          {role === 'citizen' && tab === 'nearby' && <NearbyMap />}
          {role === 'citizen' && tab === 'report' && (
            <ReportForm onDone={() => setTab('history')} onBack={() => setTab('home')} uid={session.user.id} />
          )}
          {role === 'collector' && (tab === 'home' || tab === 'routes') && (
            <Collector key={tab} name={profile.name} startPage={tab === 'routes' ? 'map' : 'jobs'} />
          )}
          {role === 'admin' && (tab === 'home' || tab === 'livemap') && (
            <Admin key={tab} name={profile.name} startPage={tab === 'livemap' ? 'map' : 'overview'} />
          )}
          {role === 'admin' && tab === 'users' && <Users />}
          {tab === 'alerts' && <Notifications userId={session.user.id} />}
          {tab === 'profile' && <Profile profile={profile} email={session.user.email} onSaved={setProfile} />}
        </div>
      </main>

      <nav className="app-nav" aria-label="Main" data-ind={IND[role]}>
        {TABS[role].map(([key, Icon, label, center]) =>
          center ? (
            <button key={key} type="button" onClick={() => setTab(key)} aria-label="Report waste" className="nav-fab-wrap">
              <span className="nav-fab"><Icon size={26} /></span>
              <span className="nav-fab-label">{label}</span>
            </button>
          ) : (
            <button key={key} type="button" onClick={() => setTab(key)}
              aria-current={tab === key ? 'page' : undefined} className={`nav-item ${tab === key ? 'on' : ''}`}>
              <span className="nav-pill">
                <Icon size={22} strokeWidth={tab === key ? 2.25 : 1.75} />
                {key === 'alerts' && <UnreadBadge userId={session.user.id} />}
              </span>
              {label}
            </button>
          )
        )}
      </nav>
    </div>
  )
}
