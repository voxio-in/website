// Shown for any address the site does not have: a page finder that matches plain words, so it
// works with nothing else running.

import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'

import { Button } from '#/components/site/Button'
import { Page } from '#/components/site/Page'
import Scene from '#/components/site/Scene'
import SiteLink from '#/components/site/SiteLink'
import { PRICES_SHOWN } from '#/lib/price'

const PLACES = [
  { to: '/avatar', name: '3D avatars', words: 'avatar avatars training train practice practise patient role roleplay staff student trainer 3d face learn interview interviewer receptionist' },
  { to: '/work', name: 'Customers', words: 'work customer customers client clients story stories testimonial testimonials case sit msf ribbon collaboration collaborations' },
  ...(PRICES_SHOWN ? [{ to: '/pricing', name: 'Pricing', words: 'price pricing prices cost costs much quote rupee pay fees money budget' } as const] : []),
  { to: '/calling', name: 'Phone agent', words: 'call calls calling phone ring voice answer number hindi telephone caller recording' },
  { to: '/webnav', name: 'Website helper', words: 'website site web form forms fill book booking navigation navigate button page widget chatbot helper' },
  { to: '/docs', name: 'Docs', words: 'docs documentation developer api sdk code script install npm webhook' },
  { to: '/about', name: 'About', words: 'about who team founder company people voxio singapore india echobotics' },
  { to: '/login', name: 'Log in', words: 'login log sign signin account dashboard' },
  { to: '/access', name: 'Password or account', words: 'password forgot forgotten reset locked access invite invitation signup register' },
  { to: '/privacy', name: 'Privacy', words: 'privacy data delete recording gdpr' },
  { to: '/contact', name: 'Contact', words: 'contact email help support demo talk human person message price prices cost quote' },
] as const

const score = (text: string, words: string) => {
  const has = words.split(' ')
  return text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1 && has.includes(w)).length
}

export default function NotFound() {
  const navigate = useNavigate()
  const [missed, setMissed] = useState(false)
  return (
    <Page
      top={
        <Scene top form place="desert" title="There’s nothing out here" lead="Where were you going?">
          <form
            className="vx-find"
            onSubmit={(e) => {
              e.preventDefault()
              const text = String(new FormData(e.currentTarget).get('q') ?? '')
              const best = PLACES.map((p) => ({ p, n: score(text, p.words) })).sort((a, b) => b.n - a.n)[0]!
              if (best.n) void navigate({ to: best.p.to, viewTransition: true })
              else setMissed(true)
            }}
          >
            <div className="vx-search">
              <input name="q" aria-label="Where were you going?" placeholder="For example: avatars" autoComplete="off" maxLength={200} />
              <Button type="submit" small>Go</Button>
            </div>
            <p role="status">{missed ? 'No page matches that. These are the main ones.' : 'Or pick one of these.'}</p>
            <ul>
              <li><SiteLink className="vx-link" to="/">Home</SiteLink></li>
              {PLACES.slice(0, 5).map((p) => <li key={p.to}><SiteLink className="vx-link" to={p.to}>{p.name}</SiteLink></li>)}
            </ul>
          </form>
        </Scene>
      }
    />
  )
}
