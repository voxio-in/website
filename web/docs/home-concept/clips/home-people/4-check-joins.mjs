// node 4-check-joins.mjs <who>: a handover must be as small as the step between two normal frames.
import {execFileSync as x} from 'child_process'
import {PEOPLE} from './people.mjs'
const W=320,H=180,Z=W*H*3
const fr=f=>{const b=x('ffmpeg',['-v','error','-i',f,'-vf',`scale=${W}:${H}`,'-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:1e9});return Array.from({length:b.length/Z},(_,i)=>b.subarray(i*Z,i*Z+Z))}
const d=(a,b,r=[0,0,W,H])=>{let s=0,n=0;for(let y=r[1];y<r[3];y++)for(let q=r[0];q<r[2];q++)for(let c=0;c<3;c++){const i=(y*W+q)*3+c;s+=Math.abs(a[i]-b[i]);n++}return s/n}
const wall=[0,0,140,60],face=[178,20,232,80]
const who=process.argv[2]
const V=Object.fromEntries(['main',...Object.keys(PEOPLE[who].moves)].map(k=>[k,fr(`${who}/${who}_${k}.mp4`)]))
const m=V.main
for(const [k,v] of Object.entries(V)){const s=v.slice(1).map((f,i)=>d(v[i],f));const st=[...s].sort((a,b)=>a-b);const mx=Math.max(...s)
console.log(k,v.length,'frames | step median',st[st.length>>1].toFixed(2),'max',mx.toFixed(2),'@',s.indexOf(mx),k!=='main'?`| join@72 ${s[71].toFixed(2)}`:'')
for(const [n,a,b] of [['main end -> its start',m.at(-1),v[0]],['its end -> main start',v.at(-1),m[0]]])console.log('   ',n,'all',d(a,b).toFixed(2),'wall',d(a,b,wall).toFixed(2),'face',d(a,b,face).toFixed(2))}
