import {edit} from './v.mjs';import fs from 'fs';
const X=(what,back)=>`Remove ${what} from this photograph completely, together with the shadow. Fill the space with what would be behind: ${back}, continuing naturally. Everything else stays exactly as it is, pixel for pixel: same camera, same framing, same colours, same light. No furniture, no objects, no people, no text.`;
const J=[
 ['e-price.png',['n-road.png','for_b.png'],'Use the first photograph as the exact scene: same forest road with gold leaves, same light, same dark cyan and gold colours, same camera and framing. Add the two armchairs from the second photograph standing side by side on the road in the lower left half, the teal one left and the golden mustard one right of it, turned slightly towards each other, each about a third of the picture high, with natural soft shadows on the asphalt and a few leaves around their feet. The right side of the picture stays free. Photorealistic, no people, no text.'],
 ['q-hill.png',['w-hill.png'],X('the golden armchair','the same sunlit grass, hill and sky')],
 ['q-web.png',['e-web.png'],X('the teal armchair','the same dark ridge, trees and ground')],
 ['q-phone.png',['e-phone.png'],X('the telephone and the round wooden table','the same tall grasses, dark ground and golden sky')],
 ['q-avatar.png',['e-avatar.png'],X('both armchairs','the same ferns, ground and dark forest')],
 ['q-price.png',['e-price.png'],X('both armchairs','the same road, leaves and forest')]];
const todo=()=>J.filter(j=>!fs.existsSync(j[0])&&j[1].every(f=>fs.existsSync(f)));
for(let r=0;r<12&&J.some(j=>!fs.existsSync(j[0]));r++){for(const [o,s,t] of todo())await edit(s,o,t).catch(e=>console.log(o,String(e).slice(0,30)));if(J.some(j=>!fs.existsSync(j[0])))await new Promise(k=>setTimeout(k,25000))}console.log('left',J.filter(j=>!fs.existsSync(j[0])).map(j=>j[0]).join());
