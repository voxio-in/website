// The dashboard's frame: one joined menu at the top on wide screens, four tabs at the bottom on
// a phone, and the signed-in person's menu. What isn't daily work (settings, labs, the theme,
// logging out) sits behind the name, or behind More on a phone.

import { Link, useNavigate, useRouter, useRouterState } from '@tanstack/react-router'
import { AudioLinesIcon, ChartNoAxesColumnIcon, CodeXmlIcon, HouseIcon, LibraryBigIcon, LogOutIcon, MenuIcon, MessagesSquareIcon, MoonIcon, MousePointer2Icon, SearchIcon, SettingsIcon, SmileIcon, SparklesIcon, SunIcon, type LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'

import { ASSISTANT_ON, DASHBOARDS_ON } from '#/lib/features'
import { forgetViewer } from '#/lib/dashboard/viewer'
import { logOut } from '#/server/auth'
import { Scene } from '../vavo/Scene'
import { MenuButton, MenuLink, MoreMenu } from './MoreMenu'

export type Person = { name: string; email: string }
export type Theme = 'light' | 'dark'

type Item = { to: string; label: string; Icon: LucideIcon; /** Pages that belong to this item besides its own. */ also?: string[] }

const MAIN: Item[] = [
  { to: '/dashboard', label: 'Home', Icon: HouseIcon },
  { to: '/dashboard/flows', label: 'Agents', Icon: AudioLinesIcon },
  { to: '/dashboard/conversations', label: 'Conversations', Icon: MessagesSquareIcon },
  { to: '/dashboard/voices', label: 'Library', Icon: LibraryBigIcon, also: ['/dashboard/avatars', '/dashboard/knowledge', '/dashboard/numbers'] },
  { to: '/dashboard/developers', label: 'Developers', Icon: CodeXmlIcon },
]
/** What agents are made from. Numbers is for the Voxio team only; the server checks too. */
const LIBRARY = [
  { to: '/dashboard/voices', label: 'Voices' },
  { to: '/dashboard/avatars', label: 'Faces' },
  { to: '/dashboard/knowledge', label: 'Knowledge' },
]
/** Resellers and admins only; the server checks too. */
const LABS: Item[] = [
  ...(DASHBOARDS_ON ? [{ to: '/dashboard/dashboards', label: 'VAD', Icon: ChartNoAxesColumnIcon }] : []),
  { to: '/dashboard/webnav-lab', label: 'Web-nav lab', Icon: MousePointer2Icon },
]

const within = (path: string, to: string) => (to === '/dashboard' ? path === to : path === to || path.startsWith(`${to}/`))
const isOn = (path: string, n: Item) => [n.to, ...(n.also ?? [])].some((to) => within(path, to))
const usePath = () => useRouterState({ select: (s) => s.location.pathname.replace(/\/+$/, '') || '/' })

/** Ctrl/⌘+K and the button open Ask Voxio on a new question. */
export const askVoxio = () => { window.dispatchEvent(new Event('vx-assistant-new')); window.dispatchEvent(new Event('vx-assistant-open')) }

export function TopBar({ person, labs, admin, theme, onTheme, asking }: { person: Person; labs: boolean; admin: boolean; theme: Theme; onTheme: () => void; asking: boolean }) {
  const path = usePath()
  return (
    <header className="db-top">
      <Link to="/dashboard" className="db-brand" aria-label="Voxio, home"><Scene className="db-brand-vavo" face still place="face" delay={0} every={[40, 80]} label="VAvo" /><span>voxio</span></Link>
      <nav className="db-btngroup db-mainnav" aria-label="Dashboard">
        {MAIN.map((n) => {
          const on = isOn(path, n)
          return <Link key={n.to} to={n.to} className={`db-gbtn${on ? ' is-sel' : ''}`} aria-current={on ? 'page' : undefined}>{on && <n.Icon size={20} />}{n.label}</Link>
        })}
      </nav>
      <div className="db-btngroup db-topside" role="group" aria-label="You">
        <Link to="/dashboard/conversations" search={{ find: true }} className="db-gbtn is-icon" aria-label="Search conversations" title="Search conversations"><SearchIcon size={20} /></Link>
        {ASSISTANT_ON && <button type="button" className={`db-gbtn is-icon${asking ? ' is-sel' : ''}`} aria-pressed={asking} aria-label="Ask Voxio" title="Ask Voxio (Ctrl+K)" onClick={askVoxio}><SparklesIcon size={20} /></button>}
        <MoreMenu label={`${person.name}: settings and log out`} className="db-gbtn" trigger={<span className="db-me">{person.name.trim().split(/\s+/)[0] || 'You'}</span>}>
          <PersonMenu person={person} labs={labs} admin={admin} theme={theme} onTheme={onTheme} />
        </MoreMenu>
      </div>
    </header>
  )
}

/** A phone's menu: the three daily pages, and everything else behind More. */
export function Tabs({ person, labs, admin, theme, onTheme }: { person: Person; labs: boolean; admin: boolean; theme: Theme; onTheme: () => void }) {
  const path = usePath()
  const tabs = MAIN.slice(0, 3)
  const more = !tabs.some((n) => isOn(path, n))
  return (
    <nav className="db-tabs" aria-label="Dashboard">
      {tabs.map((n) => {
        const on = isOn(path, n)
        return <Link key={n.to} to={n.to} className={on ? 'is-sel' : undefined} aria-current={on ? 'page' : undefined}><n.Icon size={21} />{n.label === 'Conversations' ? 'Talks' : n.label}</Link>
      })}
      <MoreMenu label="More" className={more ? 'is-sel' : undefined} trigger={<><MenuIcon size={21} />More</>}>
        {MAIN.slice(3).map((n) => <MenuLink key={n.to} to={n.to} icon={<n.Icon size={20} />}>{n.label}</MenuLink>)}
        {ASSISTANT_ON && <MenuLink to="/dashboard/assistant" icon={<SparklesIcon size={20} />}>Ask Voxio</MenuLink>}
        <PersonMenu person={person} labs={labs} admin={admin} theme={theme} onTheme={onTheme} />
      </MoreMenu>
    </nav>
  )
}

function PersonMenu({ person, labs, admin, theme, onTheme }: { person: Person; labs: boolean; admin: boolean; theme: Theme; onTheme: () => void }) {
  const navigate = useNavigate()
  const router = useRouter()
  return (
    <>
      <div className="db-menu-who"><b>{person.name}</b><small>{person.email}</small></div>
      {labs && LABS.map((n) => <MenuLink key={n.to} to={n.to} icon={<n.Icon size={20} />}>{n.label}</MenuLink>)}
      <MenuButton stay icon={theme === 'dark' ? <SunIcon size={20} /> : <MoonIcon size={20} />} onClick={onTheme}>{theme === 'dark' ? 'Light colours' : 'Dark colours'}</MenuButton>
      {admin && <MenuLink to="/dashboard/vavo" icon={<SmileIcon size={20} />}>VAvo scenes</MenuLink>}
      <MenuLink to="/dashboard/settings" icon={<SettingsIcon size={20} />}>Settings</MenuLink>
      <MenuButton icon={<LogOutIcon size={20} />} onClick={async () => { await logOut(); forgetViewer(); router.clearCache(); void navigate({ to: '/login' }) }}>Log out</MenuButton>
    </>
  )
}

/** The Library's own pages, above each of them. */
export function LibraryTabs({ admin }: { admin: boolean }) {
  const path = usePath()
  const items = admin ? [...LIBRARY, { to: '/dashboard/numbers', label: 'Numbers' }] : LIBRARY
  if (!items.some((n) => within(path, n.to))) return null
  return (
    <nav className="db-btngroup db-libtabs" aria-label="Library">
      {items.map((n) => {
        const on = within(path, n.to)
        return <Link key={n.to} to={n.to} className={`db-gbtn${on ? ' is-sel' : ''}`} aria-current={on ? 'page' : undefined}>{n.label}</Link>
      })}
    </nav>
  )
}

const THEME_KEY = 'vx-dash-theme'

/** Light unless this browser chose dark. */
export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>('light')
  useEffect(() => { try { if (localStorage.getItem(THEME_KEY) === 'dark') setTheme('dark') } catch { /* private window */ } }, [])
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem(THEME_KEY, next) } catch { /* private window: kept for this visit */ }
    setTheme(next)
  }
  return [theme, toggle]
}
