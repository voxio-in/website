import { chromium } from 'playwright'
const b = await chromium.launch(); const p = await b.newPage()
p.on('pageerror', e => console.log('PAGEERROR', e.message)); p.on('console', m => console.log('CONSOLE', m.text()))
await p.setContent('<h1>x</h1>'); await p.addScriptTag({ path: process.argv[2] })
console.log(await p.evaluate(`(() => { const o = new VXO.WebActionOverlay({ indicator: 'island' }, () => {}); window.o=o; o.present(true); o.voice('listening');
 const sr=o.host.shadowRoot; const i=sr.querySelector('.isl'); const sh=sr.querySelector('.shell'); const cs=getComputedStyle(sh);
 return JSON.stringify({island:!!o.island, isl:!!i, cls:i&&i.className, f:i&&i.dataset.f, hostInDoc:document.contains(o.host), w:sh&&sh.style.width, op:cs.opacity, disp:getComputedStyle(i).display, rect:i.getBoundingClientRect(), layer: getComputedStyle(sr.querySelector('.layer')).display}) })()`))
await b.close()
