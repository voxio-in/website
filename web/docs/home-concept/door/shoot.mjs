// node shoot.mjs name look width samples count i,i,i   -> out/name-ii.png
import http from 'http';import fs from 'fs';import path from 'path';import { chromium } from 'file:///D:/vx/website/web/node_modules/playwright/index.mjs'
const [name,look,width,samples,count,list]=process.argv.slice(2),T={'.html':'text/html','.js':'text/javascript','.png':'image/png'}
const s=http.createServer((q,r)=>{const f=path.join(process.cwd(),decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',T[path.extname(f)]??'application/octet-stream');r.end(d)})}).listen(0,'127.0.0.1')
await new Promise(k=>s.on('listening',k));const b=await chromium.launch({channel:'chrome',args:['--use-angle='+(process.env.ANGLE??'gl')+'','--enable-gpu','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message.slice(0,400)));p.on('console',m=>m.type()=='error'&&console.log('LOG',m.text().slice(0,400)))
await p.goto(`http://127.0.0.1:${s.address().port}/door.html`);await p.waitForFunction('window.ready',null,{timeout:15000});await p.evaluate(e=>Object.assign(window,e),JSON.parse(process.env.L??'{}'));await p.evaluate(([l,w])=>setup(l,w),[look,+width])
fs.mkdirSync('out',{recursive:true});const all=list.includes('-')?(([a,z])=>Array.from({length:z-a+1},(_,i)=>+a+i))(list.split('-').map(Number)):list.split(',').map(Number)
for(const i of all){const f=`out/${name}-${String(i).padStart(2,'0')}.png`;if(fs.existsSync(f)&&!process.env.AGAIN)continue;const r=await p.evaluate(([t,n])=>shoot(t,n),[i/(count-1),+samples]);fs.writeFileSync(f,Buffer.from(r.png.split(',')[1],'base64'));console.log(f,r.n,r.ms+'ms')}
await b.close();s.close()
