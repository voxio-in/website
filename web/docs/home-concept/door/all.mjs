// Matches each door's paint to the wall photograph, then draws every angle.   node all.mjs <width> <samples> <count>
import {execFileSync as run} from 'child_process';import fs from 'fs'
const [W,N,C]=process.argv.slice(2),wall=process.env.WALL,X=[270,1560,2840,4120,5405],only=process.argv[5]?.split(','),names=['teal','oak','green','sand','gold']
const lin=c=>(c/=255)<=.04045?c/12.92:((c+.055)/1.055)**2.4
const mean=(f,vf)=>[...run('ffmpeg',['-v','error','-i',f,'-vf',vf+',scale=1:1:flags=area,format=rgb24','-f','rawvideo','-'])].map(lin)
for(let i=0;i<5;i++){const n=names[i];if(only&&!only.includes(n))continue;const want=mean(wall,`scale=6336:2688,crop=300:900:${X[i]+190}:1200`).map((v,j)=>v*[.93,.9,.84][j]);let c=i==1?[1,1,1]:want.slice()
for(let k=0;k<2;k++){run('node',['shoot.mjs','cal-'+n,(i==1?'oak.png:':'')+c.join(),'200','48','2','0'],{env:{...process.env,AGAIN:'1'}});const got=mean(`out/cal-${n}-00.png`,`crop=80:230:60:90`);c=c.map((v,j)=>Math.min(1.6,v*want[j]/got[j]))}
fs.writeFileSync(`out/${n}.txt`,(i==1?'oak.png:':'')+c.map(v=>v.toFixed(4)).join());console.log(n,fs.readFileSync(`out/${n}.txt`,'utf8'))
run('node',['shoot.mjs',n,fs.readFileSync(`out/${n}.txt`,'utf8'),W,N,C,`0-${C-1}`],{env:process.env})
// open, large enough to walk past
run('node',['shoot.mjs',n+'-open',fs.readFileSync(`out/${n}.txt`,'utf8'),'1200','256','2','1'],{env:process.env})}

