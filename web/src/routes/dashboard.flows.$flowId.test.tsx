// The Test tab: try the flow for real, by voice in the browser, by chat, or on your phone,
// through the VoxioAgents SDK. The agent and one main button: that click is the start, and the call
// opens already connecting. The call can also show, as code, everything sent and received.

import { CopyButton, ExpandButton } from '#/components/dashboard/kit/ExpandButton'
import { Link, createFileRoute } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Suspense, lazy, useCallback, useMemo, useRef, useState } from 'react'

import { AgentPic } from '#/components/dashboard/AgentPic'
import Icon, { type IconName } from '#/components/dashboard/Icon'
import type { BrowserResult } from '#/components/dashboard/test/BrowserTest'
import type { ParticipantsGraph } from 'voxioagent/client'
import { facesOn } from '#/lib/dashboard/participants'
import type { ChatResult } from '#/components/dashboard/test/ChatTest'
import LivePanel from '#/components/dashboard/test/LivePanel'
import PhoneTest, { type PhoneResult } from '#/components/dashboard/test/PhoneTest'
import WirePanel from '#/components/dashboard/test/WirePanel'
import TestSettings, { changedCount, type TestOverrides } from '#/components/dashboard/test/TestSettings'
import { useWire } from '#/components/dashboard/test/wire'
import { Dialog, DialogActions, Loading, Notice, Toggle, useFlow } from '#/components/dashboard/ui'
import { clipName, showsData, unwire } from '#/lib/dashboard/client'
import { hasSteps, importedCustoms, isSet } from '#/lib/dashboard/testCall'
import type { Account, TestSetup } from '#/lib/dashboard/types'
import { getAccount, getTestSetup, saveTestSession } from '#/server/dashboard/api'

// WebRTC and the chat widget only exist in the browser: these chunks never load on the server.
const BrowserTest = lazy(() => import('#/components/dashboard/test/BrowserTest'))
const ChatTest = lazy(() => import('#/components/dashboard/test/ChatTest'))

export const Route = createFileRoute('/dashboard/flows/$flowId/test')({
  staleTime: 10_000,
  loader: async ({ params }) => {
    const [setup, acct] = await Promise.all([getTestSetup({ data: { key: params.flowId } }), getAccount()])
    return { setup: unwire<TestSetup>(setup), acct: unwire<Account>(acct) }
  },
  component: TestTab,
})

const LIPSYNC = {
  s3fd: { value: 'wav2lip', label: 'Standard' },
  dwpose: { value: 'musetalk', label: 'Detailed' },
} as const

type Kind = 'browser' | 'chat' | 'phone'
type Result = (BrowserResult | PhoneResult | ChatResult) & { note?: string }

type Gap = { key: 'stt' | 'tts' | 'agent'; title: string; text: string; page: 'voice' | 'workflow'; action: string }

function TestTab() {
  const { setup: setupRes, acct } = Route.useLoaderData()
  const { flow, reload } = useFlow()
  const setup = setupRes.ok ? setupRes.data : null
  const voices = acct.ok ? acct.data.voices : []
  const avatars = acct.ok ? acct.data.avatars : []

  const hasVision = !!(flow.running_vision_id || flow.vision_id)
  // The avatar follows the flow's own setting on the Avatar tab.
  const avatar = facesOn(flow.participants as ParticipantsGraph | null | undefined)
  const [camera, setCamera] = useState(false)
  const [open, setOpen] = useState<Kind | null>(null)
  const [live, setLive] = useState(false)
  const [showCode, setShowCode] = useState(false)
  const wire = useWire()
  const wireNow = useRef(wire.entries)
  wireNow.current = wire.entries
  const [result, setResult] = useState<Result | null>(null)

  // "Settings for this test": never saved to the flow; kept while the page is open.
  const [tsetOpen, setTsetOpen] = useState(false)
  const [over, setOver] = useState<TestOverrides>({ knobs: {} })
  const face = avatars.find((a) => a.uuid === flow.faces.expressions[0]?.uuid)
  const lipsync = LIPSYNC[face?.detector ?? 's3fd']

  const customs = useMemo(() => {
    const c = setup?.imported ? importedCustoms(flow) : {}
    // "Settings for this test" go on top, for this test only.
    if (over.tts) c.tts_id = over.tts
    if (over.stt) c.stt_id = over.stt
    Object.assign(c, over.knobs)
    if (avatar && changedCount(over)) c['lipsync-model'] = lipsync.value
    return Object.keys(c).length ? c : undefined
  }, [setup?.imported, flow, over, avatar, lipsync.value])

  // What the flow is missing. A voice picked under "Try different settings" fills that gap.
  const gaps: Gap[] = []
  if (!isSet(flow.stt) && !customs?.stt_id) gaps.push({ key: 'stt', title: 'Listening isn’t set up', text: 'The agent can’t hear callers without a speech-to-text setup.', page: 'voice', action: 'Set up listening' })
  if (!isSet(flow.tts) && !customs?.tts_id) gaps.push({ key: 'tts', title: 'Speaking isn’t set up', text: 'The agent can’t talk without a voice.', page: 'voice', action: 'Choose a voice' })
  if (!hasSteps(flow)) gaps.push({ key: 'agent', title: 'The workflow is empty', text: 'The agent has nothing to say or do yet.', page: 'workflow', action: 'Build the workflow' })
  const voiceReady = !gaps.length
  const chatReady = !gaps.some((g) => g.key === 'agent')

  // The browser session is built once per set of options; they only change while idle.
  // Who sees and hears whom, from the Participants tab; the SDK's default when none are saved.
  const participants = (flow.participants as ParticipantsGraph | null | undefined) ?? undefined
  const sessionKey = `${flow.key}|${avatar}|${camera}|${JSON.stringify(customs ?? {})}|${JSON.stringify(participants ?? null)}`

  const onDone = useCallback(async (r: BrowserResult | PhoneResult | ChatResult) => {
    setResult(r)
    // The message log goes with it, so the session can be read back like the live test.
    const saved = unwire(await saveTestSession({ data: { key: flow.key, session: JSON.stringify({ ...r, wire: wireNow.current }) } }))
    if (!saved.ok) setResult({ ...r, note: `Couldn’t keep this conversation: ${saved.reason}` })
    await reload()
  }, [flow.key, reload])

  const openTest = (k: Kind) => {
    wire.clear()
    setResult(null)
    setOpen(k)
  }
  const close = useCallback(() => { setOpen(null); setLive(false) }, [])

  const transcriptText = () => (result?.transcript ?? []).map((t) => `${t.role === 'user' ? 'You' : 'Agent'}: ${t.content}`).join('\n')

  if (!setup) {
    return (
      <div className="db-page">
        <header className="db-pagehead"><div><h1 className="db-h1">Test</h1></div></header>
        <Notice kind="err">{setupRes.ok ? 'Couldn’t load.' : setupRes.reason}</Notice>
      </div>
    )
  }

  const who = { name: flow.flow_name, id: flow.key, face: flow.face }
  // Why each one can't run now; null when it can.
  const gate = !setup.testable ? 'Not on the voice servers yet' : null
  const ways: Record<Kind, { icon: IconName; button: string; blocked: string | null }> = {
    browser: { icon: 'voice', button: 'Start talking', blocked: gate ?? (!chatReady ? 'Write what it says first' : !voiceReady ? 'Finish its voice first' : null) },
    chat: { icon: 'list', button: 'Chat instead', blocked: gate ?? (!setup.chatUrl ? 'No chat server is configured' : !chatReady ? 'Write what it says first' : null) },
    phone: { icon: 'phone', button: 'Call my phone', blocked: gate ?? (!flow.numbers.length ? 'Attach a number first' : !voiceReady ? 'Finish its voice first' : null) },
  }
  // One filled button: talking, or chatting while its voice isn't ready.
  const lead: Kind = ways.browser.blocked && !ways.chat.blocked ? 'chat' : 'browser'
  // Phone tests that aren't there yet take no room.
  const others = (['browser', 'chat', 'phone'] as const).filter((k) => k !== lead && !ways[k].blocked && (k !== 'phone' || setup.phone))

  const gapList = (
    <ul className="db-testgaps-list">
      {gaps.map((g) => (
        <li key={g.key}>
          <Icon name={g.key === 'agent' ? 'flows' : 'voice'} size={20} />
          <span><b>{g.title}</b><span className="db-muted">{g.text}</span></span>
          <Link to={`/dashboard/flows/$flowId/${g.page}` as '/dashboard/flows/$flowId'} params={{ flowId: flow.key }} className="db-btn">{g.action}</Link>
        </li>
      ))}
    </ul>
  )

  // After a call: read it back, or change what it says. Talk again comes last, from the call itself.
  const after = result && (
    <>
      {result.transcript.length > 0 && <CopyButton text={transcriptText} />}
      <Link to="/dashboard/conversations" search={{ id: result.sessionId }} className="db-gbtn"><Icon name="list" size={20} />See the conversation</Link>
      <Link to="/dashboard/flows/$flowId/workflow" params={{ flowId: flow.key }} className="db-gbtn"><Icon name="flows" size={20} />Change what it says</Link>
    </>
  )
  const changed = changedCount(over)
  const main = ways[lead]

  return (
    <div className="db-page db-test">
      <section className="db-card db-callcard">
        <AgentPic id={flow.key} face={flow.face} size={176} />
        <h1 className="db-h1">{lead === 'chat' ? 'Chat with it' : 'Talk to it'}</h1>
        <p>{lead === 'chat' ? 'Type to it, the way people will on your site.' : avatar ? 'A video call with its face, in your browser. You speak, it answers.' : 'A voice call in your browser. You speak, it answers.'} It is kept under Conversations.</p>
        {hasVision && lead === 'browser' && (
          <label className="db-testopt"><Toggle on={camera} onChange={setCamera} /><span>Let it see my camera</span></label>
        )}
        {gaps.length > 0 && setup.testable && gapList}
        {/* The button grows into the call and shrinks back on close (Dialog's layoutId).
            While the call is open, a hidden copy keeps its place. */}
        {open === lead ? (
          <span className="db-btn db-btn-lg db-morph-ghost" aria-hidden="true"><Icon name={main.icon} size={22} />{main.button}</span>
        ) : (
          <motion.span layoutId={`test-${lead}`} className="db-morph-from" style={{ borderRadius: 32 }}>
            <button type="button" className="db-btn db-primary db-btn-icon db-btn-lg" disabled={!!main.blocked} onClick={() => openTest(lead)}>
              <Icon name={main.icon} size={22} />{lead === 'chat' ? 'Start chatting' : main.button}
            </button>
          </motion.span>
        )}
        {main.blocked && !(gaps.length > 0 && setup.testable) && <p>{setup.testable ? `${main.blocked}.` : setup.reason}</p>}
        <span className="db-btngroup db-callcard-more" role="group" aria-label="Other ways">
          {others.map((k) => <button key={k} type="button" className="db-gbtn" onClick={() => openTest(k)}><Icon name={ways[k].icon} size={20} />{ways[k].button}</button>)}
          {setup.testable && chatReady && (
            <button type="button" className={`db-gbtn${changed ? ' is-on' : ''}`} onClick={() => setTsetOpen(true)}>
              <Icon name="sliders" size={20} />{changed ? `${changed} setting${changed === 1 ? '' : 's'} changed for this test` : 'Settings for this test'}
            </button>
          )}
        </span>
      </section>

      {tsetOpen && (
        <Dialog title="Settings for this test" sub="Only for tests on this page. The agent itself stays as it is." onClose={() => setTsetOpen(false)} wide>
          <TestSettings flow={flow} voices={voices} value={over} onChange={setOver} />
          <DialogActions cancel="Put them back" onCancel={() => setOver({ knobs: {} })} action="Done" onAction={() => setTsetOpen(false)} />
        </Dialog>
      )}

      <AnimatePresence>
      {open && setup.flowKey && (
        <Dialog key={open} layoutId={`test-${open}`} big={open !== 'phone' || live || showCode} title={clipName(flow.flow_name)} onClose={close}
          sub={open === 'phone' && !live ? 'It rings the number you enter, from this agent’s number.' : undefined}
          actions={open !== 'phone' && <ExpandButton solo icon={<Icon name="code" size={20} />} open={showCode} label={showCode ? 'Hide messages' : 'Messages'} aria-pressed={showCode} onClick={() => setShowCode(!showCode)} />}>
          <div className={`db-call${showCode ? ' has-log' : ''}`}>
            <div className="db-call-main">
              <Suspense fallback={open === 'phone' ? <Loading inline label="Getting ready" /> : <LivePanel state="connecting" startedAt={null} lines={[]} voice who={who} />}>
                {open === 'browser' && (
                  <BrowserTest key={sessionKey} flowKey={setup.flowKey} setup={setup} video={avatar} camera={camera} customs={customs} participants={participants} showData={showsData(flow)} who={who} autoStart after={after} log={wire.log} onLive={setLive} onDone={onDone} />
                )}
                {open === 'chat' && <ChatTest flowKey={setup.flowKey} chatUrl={setup.chatUrl} showData={showsData(flow)} who={who} autoStart after={after} log={wire.log} onLive={setLive} onDone={onDone} />}
                {open === 'phone' && <PhoneTest flow={flow} setup={setup} customs={customs} who={who} log={wire.log} onLive={setLive} onDone={onDone} />}
              </Suspense>
              {result?.note && !live && <Notice kind="err">{result.note}</Notice>}
            </div>
            {showCode && <WirePanel entries={wire.entries} onClear={wire.clear} />}
          </div>
        </Dialog>
      )}
      </AnimatePresence>
    </div>
  )
}
