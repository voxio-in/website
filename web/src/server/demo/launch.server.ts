// Opens a real website with the agent on it, from the dashboard: runs the same launcher as
// `node scripts/webnav-lab/visit.mts <url>` (a Chrome window on this machine, the site mapped on connect).
// Only on a server running on the presenter's own machine: on voxio.in a browser would open on the server.

import { spawn, type ChildProcess } from 'node:child_process'
import { existsSync, mkdirSync, openSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

export type LaunchOptions = { url: string; flowKey?: string; indicator?: 'island' | 'pill' | 'glow'; remap?: boolean; face?: boolean }
export type Launch = { id: string; url: string; startedAt: string; state: 'running' | 'ended'; exitCode?: number | null; log: string }

const ROOT = resolve(process.cwd())
const LAUNCHER = join(ROOT, 'scripts', 'webnav-lab', 'visit.mts')
const LOGS = join(ROOT, 'scripts', 'webnav-lab', 'logs')
const launches = new Map<string, { info: Launch; child: ChildProcess }>()

/** A URL the launcher may open: http(s), with a host, nothing else. */
export function demoUrl(raw: string): string | null {
  const s = raw.trim()
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`)
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null
    if (!u.hostname.includes('.') && u.hostname !== 'localhost') return null
    return u.toString()
  } catch {
    return null
  }
}

/** Whether the request came to a server on this machine (localhost), so a window can open in front of the user. */
export const isLocalRequest = (host: string | null) => !!host && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host)

export function startLaunch(o: LaunchOptions): Launch {
  if (!existsSync(LAUNCHER)) throw new Error('The launcher script is not on this machine.')
  mkdirSync(LOGS, { recursive: true })
  const id = Date.now().toString(36)
  const log = join(LOGS, `visit-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}-${id}.log`)
  const out = openSync(log, 'a')
  const args = [
    ...(existsSync(join(ROOT, '.env')) ? ['--env-file=.env'] : []),
    '--experimental-strip-types',
    '--no-warnings',
    LAUNCHER,
    o.url,
    // A chosen flow runs as itself: no generic web-nav customs over its graph and prompt (those are for the lab flow)
    ...(o.flowKey ? ['--flow', o.flowKey, '--no-customs'] : []),
    ...(o.indicator ? ['--indicator', o.indicator] : []),
    ...(o.remap ? ['--remap'] : []),
    ...(o.face === false ? ['--no-face'] : []),
  ]
  const child = spawn(process.execPath, args, { cwd: ROOT, stdio: ['ignore', out, out], windowsHide: true })
  const info: Launch = { id, url: o.url, startedAt: new Date().toISOString(), state: 'running', log }
  child.on('exit', (code) => {
    info.state = 'ended'
    info.exitCode = code
  })
  launches.set(id, { info, child })
  return info
}

/** Only a runaway session's log is cut, to its last this-many lines; the file always has everything. */
const SHOWN_MAX = 20_000

/**
 * Launches from this server's lifetime, newest first, each with its WHOLE log, every line as the terminal prints it
 * (time included), and the path of its session log (what she was sent, what was on screen).
 */
export function listLaunches(): (Launch & { tail: string[]; sessionLog?: string })[] {
  return [...launches.values()]
    .map(({ info }) => {
      let tail: string[] = []
      let sessionLog: string | undefined
      try {
        // The flow key and keys are never printed by the launcher; the log is safe to show to the admin.
        tail = readFileSync(info.log, 'utf8').split(/\r?\n/).filter(Boolean).slice(-SHOWN_MAX)
        sessionLog = tail.map((l) => /\[visit\] session log[^:]*\): (.+)$/.exec(l)?.[1]).find(Boolean)
      } catch {}
      return { ...info, tail, ...(sessionLog ? { sessionLog } : {}) }
    })
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
}

/** A launch's session log, whole (what she was sent, what was on screen). Only for a launch this server started. */
export function readSessionLog(id: string): string | null {
  const l = launches.get(id)
  if (!l) return null
  const path = listLaunches().find((x) => x.id === id)?.sessionLog
  // Only a file in the lab's logs folder (the path comes from the launcher's own log)
  if (!path || !path.replace(/\\/g, '/').startsWith(LOGS.replace(/\\/g, '/'))) return null
  try {
    return readFileSync(path, 'utf8')
  } catch {
    return null
  }
}

export function stopLaunch(id: string): boolean {
  const l = launches.get(id)
  if (!l || l.info.state !== 'running') return false
  l.child.kill()
  return true
}
