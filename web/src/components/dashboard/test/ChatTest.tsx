// The chat half of the Test tab: type to the flow through the SDK's chat
// (ChatbotLogic from @voxio/widget), authenticated with the flow's API key.
// Loaded with React.lazy: @voxio/widget defines custom elements on import,
// which only works in a browser.

import { ChatbotLogic } from 'voxioagent/widget'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import Icon from '../Icon'
import type { TestTurn } from '#/lib/dashboard/types'
import { extraOf, packetsOf } from '#/lib/dashboard/result'
import LivePanel, { type Line, type LiveState, type Who } from './LivePanel'
import { loggingFetch, type WireLog } from './wire'

export type ChatResult = { sessionId: string; type: 'chat'; startTime: string; seconds: number; status: string; transcript: TestTurn[] }

const LABELS = { listening: 'Your turn', thinking: 'Thinking…', speaking: 'Replying…', ended: 'Chat ended' }

export default function ChatTest({ flowKey, chatUrl, showData, who, autoStart, after, log, onLive, onDone }: {
  flowKey: string
  /** Show the agent's extra data bubbles. */
  showData?: boolean
  chatUrl: string
  /** Who the chat is with. */
  who?: Who
  /** Starts as it opens: the button that opened it was the start. */
  autoStart?: boolean
  /** Buttons beside Chat again once it is over. */
  after?: ReactNode
  /** Records what is sent and received, for the code view. */
  log: WireLog
  onLive: (live: boolean) => void
  onDone: (r: ChatResult) => void
}) {
  const logic = useRef<ChatbotLogic | null>(null)
  const [phase, setPhase] = useState<'idle' | 'connecting' | 'open' | 'ended'>('idle')
  const [lines, setLines] = useState<Line[]>([])
  const [reply, setReply] = useState<'none' | 'waiting' | 'streaming'>('none')
  const [err, setErr] = useState<string | null>(null)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  /** What the latest reply carried besides its words. */
  const extras = useRef<Promise<Record<string, unknown>[]>>(Promise.resolve([]))
  const linesRef = useRef(lines)
  linesRef.current = lines

  const open = phase === 'connecting' || phase === 'open'
  useEffect(() => onLive(open), [open, onLive])
  // Leaving the page ends the chat session on the server.
  useEffect(() => () => logic.current?.dispose(), [])

  const start = async () => {
    setErr(null)
    setLines([])
    setStartedAt(null)
    setPhase('connecting')
    // Every request (start_session, process_input and its streamed reply) is logged.
    // The GPU agent server reads the flow key from a flow_api_key header (the SDK puts it in the body).
    const logged = loggingFetch(log)
    const withKey: typeof fetch = async (input, init) => {
      const res = await logged(input, { ...init, headers: { ...(init?.headers as Record<string, string> | undefined), flow_api_key: flowKey } })
      // The SDK hands over only the words; a score, feedback or other data is read from a copy of the reply.
      extras.current = res.clone().text().then((t) => packetsOf(t).map((p) => extraOf((p as { out?: unknown }).out)).filter((x) => x !== null), () => [])
      return res
    }
    const l = new ChatbotLogic({ baseUrl: chatUrl, fetch: withKey })
    // A fresh conversation every time, not the one this tab used last.
    l.clearStorage()
    l.initSession()
    l.setApiKey(flowKey)
    logic.current = l
    const ok = await l.connect(null)
    // Cancelled while it was connecting.
    if (logic.current !== l) return
    if (!ok) {
      setPhase('idle')
      logic.current = null
      setErr('Couldn’t start a chat with this agent. Check that its workflow is set up, then try again.')
      return
    }
    if (l.greeting) setLines([{ role: 'agent', text: l.greeting, final: true }])
    setStartedAt(Date.now())
    setPhase('open')
  }

  const started = useRef(false)
  useEffect(() => {
    if (!autoStart || started.current) return
    started.current = true
    void start()
  }, [autoStart]) // eslint-disable-line react-hooks/exhaustive-deps

  const send = (text: string) => {
    const l = logic.current
    if (!l || reply !== 'none') return false
    setErr(null)
    setLines((ls) => [...ls, { role: 'user', text, final: true }, { role: 'agent', text: '', final: false }])
    setReply('waiting')
    void l.sendMessage(null, text, (tok) => {
      setReply('streaming')
      setLines((ls) => [...ls.slice(0, -1), { ...ls[ls.length - 1], text: ls[ls.length - 1].text + tok }])
    }).then(async (res) => {
      const data = (await extras.current).map((x): Line => ({ role: 'agent', text: JSON.stringify(x, null, 2), final: true, data: true }))
      setReply('none')
      setLines((ls) => {
        const last = ls[ls.length - 1]
        const text = last.text || res.text || ''
        // Nothing came back: drop the empty bubble and say so.
        return [...ls.slice(0, -1), ...(text ? [{ ...last, text, final: true }] : []), ...data]
      })
      if (!res.success) setErr('The agent didn’t answer. Try again.')
    })
    return true
  }

  const end = () => {
    const l = logic.current
    if (!l) return
    if (phase === 'connecting') {
      log('out', 'cancel chat')
      l.dispose()
      logic.current = null
      setPhase('ended')
      return
    }
    log('out', 'end chat', { session_id: l.sessionId })
    l.dispose()
    logic.current = null
    setPhase('ended')
    setReply('none')
    const seconds = startedAt ? Math.round((Date.now() - startedAt) / 1000) : 0
    onDone({
      sessionId: l.sessionId,
      type: 'chat',
      startTime: new Date(startedAt ?? Date.now()).toISOString(),
      seconds,
      status: 'completed',
      transcript: linesRef.current.filter((x) => x.final && x.text.trim()).map((x) => ({ role: x.role === 'agent' ? 'assistant' : 'user', content: x.text, ...(x.data ? { data: true } : {}) })),
    })
  }

  const state: LiveState = phase === 'connecting' ? 'connecting' : phase === 'ended' ? 'ended' : reply === 'waiting' ? 'thinking' : reply === 'streaming' ? 'speaking' : 'listening'

  const startButton = (
    <button type="button" className={phase === 'ended' ? 'db-gbtn is-lead' : 'db-btn db-primary db-btn-icon db-btn-lg'} onClick={() => void start()}>
      <Icon name="list" size={20} />{phase === 'ended' && startedAt ? 'Chat again' : err ? 'Try again' : 'Start chatting'}
    </button>
  )
  return (
    <>
      {phase === 'idle' && !autoStart && !err ? <div className="db-test-go">{startButton}</div> : (
        <LivePanel showData={showData} state={phase === 'idle' ? (err ? 'error' : 'connecting') : state} error={err} labels={LABELS} startedAt={startedAt} lines={lines} onEnd={end} endLabel="End chat" onSend={phase === 'open' ? send : undefined}
          voice={phase === 'idle' || phase === 'connecting'} who={who}
          after={<span className="db-btngroup" role="group" aria-label="What next">{lines.length > 0 && after}{startButton}</span>} />
      )}
    </>
  )
}
