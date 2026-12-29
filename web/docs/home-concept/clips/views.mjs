import fs from 'fs';const d=process.argv[2]+'/',W=352,H=222,o=Buffer.alloc(W*5*H*4);
for(let n=0;n<5;n++){const a=fs.readFileSync(d+`v${n}.rgb`);
 // the floor's colour in each corner region, taken as the brightest typical value along the border
 const med=(xs)=>[0,1,2].map(k=>{const v=xs.map(i=>a[i*3+k]).sort((p,q)=>p-q);return v[v.length*.6|0]});const L=[],R=[];for(let y=0;y<H;y++)for(let x=0;x<6;x++){L.push(y*W+x);R.push(y*W+W-1-x)}const l=med(L),r=med(R);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,t=x/W,f=[0,1,2].map(k=>l[k]*(1-t)+r[k]*t);let al=0;for(let k=0;k<3;k++)al=Math.max(al,(f[k]-a[i*3+k])/f[k]);al=Math.max(0,Math.min(1,(al-.07)*2.6));al*=Math.min(1,Math.min(x,W-1-x,y,H-1-y)/7);al*=Math.min(1,al/.3);if(y<11||(y<30&&al<.8))al=0;const j=(y*W*5+n*W+x)*4;for(let k=0;k<3;k++)o[j+k]=al>0?Math.max(0,Math.min(255,(a[i*3+k]-f[k]*(1-al))/al)):0;o[j+3]=al*255}}
fs.writeFileSync(d+'views.rgba',o);
