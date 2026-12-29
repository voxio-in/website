// node 3-join.mjs <who> <clip|live>: <who>_<clip>.mp4 for the account (720p), or live.mp4, the resting clip for the website (1080p).
// Joins the two halves and eases each clip onto the same resting frame R: the small offset at an edge is added back, fading over EASE frames.
import {execFileSync as x} from 'child_process'
import {spawnSync} from 'child_process'
import {PEOPLE} from './people.mjs'
const [,,who,k]=process.argv,[W,H]=k==='live'?[1920,1080]:[1280,720],Z=W*H*3,EASE=24
const fr=(f)=>{const b=x('ffmpeg',['-v','error','-i',f,'-vf',`scale=${W}:${H}:flags=lanczos`,'-f','rawvideo','-pix_fmt','yuv444p','-'],{maxBuffer:2e9});return Array.from({length:b.length/Z},(_,i)=>b.subarray(i*Z,i*Z+Z))}
const w=i=>i>=EASE?0:.5+.5*Math.cos(Math.PI*i/EASE)
const add=(F,off,k)=>{const n=F.length;for(let i=0;i<Math.min(EASE,n);i++){const f=F[k==='start'?i:n-1-i],a=w(i);for(let p=0;p<Z;p++){const v=f[p]+a*off[p];f[p]=v<0?0:v>255?255:v+.5}}}
const diff=(a,b)=>{const o=new Int16Array(Z);for(let p=0;p<Z;p++)o[p]=a[p]-b[p];return o}
process.chdir(who)
const main=fr('main-raw.mp4'),R=Buffer.from(main[0])
const save=(F,out)=>{const r=spawnSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','yuv444p','-s',`${W}x${H}`,'-r','25','-i','-','-an','-c:v','libx264','-preset','medium','-crf','13','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',out],{input:Buffer.concat(F),maxBuffer:1e8});if(r.status)throw new Error(String(r.stderr))}
if(k==='main'||k==='live'){
 // The film slides by a pixel near its end. With `shut`, only its steady start is used, forwards and back, twice: once short, once turning on closed eyes, so there is one blink in 4 s.
 const {shut}=PEOPLE[who],there=n=>[...main.slice(0,n+1),...main.slice(1,n).reverse()]
 if(!shut)add(main,diff(R,main.at(-1)),'end')
 save(shut?[...there(20),...there(shut)]:main,k==='live'?'live.mp4':`${who}_main.mp4`)}
else{const u=fr(k+'-up.mp4'),d=fr(k+'-down.mp4');add(u,diff(R,u[0]),'start');add(d,diff(R,d.at(-1)),'end');add(d,diff(u.at(-1),d[0]),'start');save([...u,...d.slice(1)],`${who}_${k}.mp4`)}
