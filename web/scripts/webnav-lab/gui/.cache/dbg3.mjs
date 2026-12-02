import { chromium } from 'playwright'
const b = await chromium.launch(); const p = await b.newPage()
await p.setContent('<h1>x</h1>'); await p.addScriptTag({ path: process.argv[2] })
console.log(await p.evaluate(`(() => { const o = new VXO.WebActionOverlay({ indicator: 'island' }, () => {}); o.present(true); o.busy(true); o.step('Filling 3 fields'); o.step('Filling 3 fields','done'); o.step('Choosing “B.Tech”');
 const v=o.host.shadowRoot.querySelector('.v-work'); v.style.width='max-content'; const a=v.offsetWidth; const r=v.querySelector('.row'); const b2=r.scrollWidth; v.style.width=''; return JSON.stringify({a,b2, step:v.querySelector('.step').scrollWidth}) })()`))
await b.close()
