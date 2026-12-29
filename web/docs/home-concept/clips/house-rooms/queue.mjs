// two at a time; a refusal waits and tries again
import fs from 'fs'
const w=s=>new Promise(k=>setTimeout(k,s*1000))
export async function queue(jobs,lanes=2){const todo=[...jobs];let refused=0
 await Promise.all(Array.from({length:lanes},async(_,l)=>{await w(l*4);while(todo.length){const i=todo.findIndex(j=>!j.after||fs.existsSync(j.after));if(i<0){await w(5);continue}const j=todo.splice(i,1)[0];if(fs.existsSync(j.out))continue
  for(let r=0;r<25&&!fs.existsSync(j.out);r++)await j.run().catch(e=>{refused++;if(!/429/.test(String(e)))console.log(j.out,String(e).slice(0,140));return w(15)})}}))
 console.log('done, refused',refused)}
