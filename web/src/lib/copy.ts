// Copies text, on the website and in the dashboard.

import { useCallback, useEffect, useRef, useState } from 'react'

/** The clipboard API exists only on secure pages (https, or localhost by name). Anywhere else, copy through a hidden text box.
 *  Text that is still being made can be given as a promise. It is handed over at once, because some browsers only allow a
 *  copy that starts inside the press itself. False when the text never came. */
export async function copyText(text: string | Promise<string>): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      if (typeof text === 'string') await navigator.clipboard.writeText(text)
      else await navigator.clipboard.write([new ClipboardItem({ 'text/plain': text.then((s) => new Blob([s], { type: 'text/plain' })) })])
      return true
    }
  } catch {
    // Refused: the fallback below.
  }
  const value = await Promise.resolve(text).catch(() => null)
  if (value === null) return false
  const ta = document.createElement('textarea')
  ta.value = value
  ta.setAttribute('readonly', '')
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none'
  document.body.appendChild(ta)
  ta.select()
  let ok = false
  try { ok = document.execCommand('copy') } catch { ok = false }
  ta.remove()
  return ok
}

/** `copied` is true for a moment after a copy that worked. */
export function useCopy(ms = 1400) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = useCallback(async (text: string) => {
    if (!(await copyText(text))) return false
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), ms)
    return true
  }, [ms])
  return { copied, copy }
}
