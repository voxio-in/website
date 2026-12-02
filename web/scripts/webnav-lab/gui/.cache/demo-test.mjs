import { chromium } from 'playwright'
const html = `<!doctype html><body style="font:15px system-ui;padding:20px"><h1>Book a visit</h1><form>
<label>Full name<input name="name"></label><br><label>Phone number<input name="phone" type="tel"></label><br>
<label>Email<input name="email" type="email"></label><br><label>Doctor<select name="doctor"><option>Dr Mehta</option><option>Dr Rao</option></select></label><br>
<label>Reason for visit<div contenteditable role="textbox" aria-label="Reason for visit" style="border:1px solid;min-height:40px"></div></label><br>
<button type="submit">Confirm booking</button></form></body>`
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 760 } })
await p.route('https://lab.test/**', r => r.fulfill({ contentType: 'text/html', body: html }))
await p.goto('https://lab.test/lab/book'); await p.addScriptTag({ path: process.argv[2] })
p.on('pageerror', e => console.log('PAGEERROR', e.message))
await p.evaluate(() => { window.logs = []; playDemo('book', { indicator: 'island', position: 'bottom-right', gate: { mode: 'native', confirm: 'tap' } }, (t, ok) => window.logs.push(`${ok === false ? '✗' : ok ? '✓' : '·'} ${t}`)) })
for (const t of [3500, 8000, 14000]) { await p.waitForTimeout(t === 3500 ? 3500 : t - (t === 8000 ? 3500 : 8000)); await p.screenshot({ path: `scripts/webnav-lab/gui/shots/demo-${t}.png` }) }
await p.waitForTimeout(8000)
console.log(await p.evaluate(() => window.logs.join('\n')))
console.log(await p.evaluate(() => [...document.querySelectorAll('input,select')].map(e => e.name + '=' + e.value).join(' ')))
await b.close()
