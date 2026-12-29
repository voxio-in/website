// Messages from the website's contact form, for the VoxioAgents team: who wrote, what they need, and a way to reply.

import { CopyButton } from '#/components/dashboard/kit/ExpandButton'
import { When } from '#/components/dashboard/When'
import { createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import { EmptyState, Notice, Page } from '#/components/dashboard/ui'
import { lastSeen, markSeen, useNewMessages } from '#/lib/dashboard/newMessages'
import { aboutName } from '#/lib/topics'
import { getMessages, type Message, type Messages } from '#/server/messages'

export const Route = createFileRoute('/dashboard/messages')({
  beforeLoad: ({ context }) => {
    if (!context.admin) throw redirect({ to: '/dashboard' })
  },
  loader: () => getMessages({ data: {} }),
  component: MessagesPage,
})

function MessagesPage() {
  const res = Route.useLoaderData()
  // One that comes in while this page is open is fetched at once.
  const router = useRouter()
  const { count } = useNewMessages()
  useEffect(() => { if (count) void router.invalidate() }, [count, router])
  return (
    <Page title="Messages" sub="What people sent from the website">
      {!res.ok ? <Notice kind="err">{res.reason}</Notice>
        : !res.data.total ? <EmptyState title="No messages yet" text="When someone writes to us from the website, or can’t log in, it shows up here." />
        : <List key={res.data.rows[0]?.id} first={res.data} />}
    </Page>
  )
}

function List({ first }: { first: Messages }) {
  const [rows, setRows] = useState(first.rows)
  const [more, setMore] = useState(first.more)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  // New since this browser last had the page open.
  const [seen, setSeen] = useState<string | null>(null)
  // Read before the next line marks them as seen, and only once.
  useEffect(() => { const before = lastSeen(); setSeen((s) => s ?? before) }, [])
  useEffect(() => { if (first.rows[0]) markSeen(first.rows[0].at) }, [first])

  const older = async () => {
    setBusy(true); setErr(null)
    try {
      const r = await getMessages({ data: { after: rows[rows.length - 1]?.id } })
      if (r.ok) { setRows((x) => [...x, ...r.data.rows]); setMore(r.data.more) } else setErr(r.reason)
    } catch { setErr('Couldn’t load older messages. Try again.') }
    setBusy(false)
  }

  return (
    <>
      <ul className="db-rows">{rows.map((m) => <li key={m.id}><Row m={m} fresh={seen !== null && m.at > seen} /></li>)}</ul>
      {err && <Notice kind="err">{err}</Notice>}
      {more && <button type="button" className="db-btn db-rows-more" disabled={busy} onClick={() => void older()}>{busy ? 'Loading' : 'Show older'}</button>}
    </>
  )
}

/** Longer than this, a message starts folded. */
const LONG = 400

function Row({ m, fresh }: { m: Message; fresh: boolean }) {
  const reach = m.email ?? m.phone
  const long = m.text.length > LONG
  const [all, setAll] = useState(false)
  return (
    <article className="db-message">
      <header>
        <h2><span className="db-name" title={m.name ?? undefined}>{m.name ?? reach ?? 'No name'}</span>{fresh && <span className="db-message-new">New</span>}{m.about && <span className="db-message-about">{aboutName(m.about)}</span>}</h2>
        <p>{m.org && <span>{m.org}</span>}<When relative at={m.at} /></p>
      </header>
      <p className={`db-message-text${m.text ? '' : ' is-none'}${long && !all ? ' is-short' : ''}`}>{m.text || (m.about === 'password' ? 'They forgot their password.' : m.about === 'account' ? 'They would like an account.' : 'They left no message, only how to reach them.')}</p>
      {long && <button type="button" className="db-textlink db-message-all" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Show less' : 'Read all of it'}</button>}
      {m.about === 'password' && <p className="db-message-care">Send a new password only to the email on the account. Anyone can type a name into the form.</p>}
      {reach && (
        <footer>
          <a className="db-btn db-primary" href={m.email ? `mailto:${encodeURIComponent(m.email).replace('%40', '@')}?subject=${encodeURIComponent(m.about === 'password' || m.about === 'account' ? 'Your VoxioAgents account' : 'Your message to VoxioAgents')}` : `tel:${reach.replace(/[^\d+]/g, '')}`}>{m.email ? 'Reply by email' : 'Call'}</a>
          <CopyButton solo text={reach} label={m.email ? 'Copy email' : 'Copy number'} title={reach} />
        </footer>
      )}
    </article>
  )
}
