import { chromium } from 'playwright'
const b = await chromium.launch(); const p = await b.newPage()
await p.setContent('<h1>x</h1>'); await p.addScriptTag({ path: process.argv[2] })
await p.evaluate(`(() => { const o = new VXO.WebActionOverlay({ indicator: 'island' }, () => {}); window.__i=o; o.present(true); o.busy(true); o.step('Filling 3 fields'); o.step('Filling 3 fields','done'); o.step('Choosing “B.Tech”') })()`)
await p.waitForTimeout(1200)
console.log(await p.evaluate(`(() => { const sr=__i.host.shadowRoot; const r=sr.querySelector('.spin'); const v=sr.querySelector('.v-work'); const cs=getComputedStyle(r); return JSON.stringify({ring:r.getBoundingClientRect(), vis:cs.visibility, disp:cs.display, bg:cs.backgroundImage.slice(0,60), mask:cs.maskImage||cs.webkitMaskImage, v:v.getBoundingClientRect(), vin:v.className, shell: sr.querySelector('.shell').getBoundingClientRect()}) })()`))
await p.screenshot({path:'scripts/webnav-lab/gui/.cache/ring.png', clip:{x:400,y:500,width:500,height:100}})
await b.close()
