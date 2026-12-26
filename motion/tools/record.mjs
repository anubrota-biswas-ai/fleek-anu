// Record graphics from milo.ai as vectors.
//   node motion/tools/record.mjs hero slack      records those two (names are in site.json)
//   node motion/tools/record.mjs all             records everything, about 12 minutes
// Writes motion/out/site/<name>.json and a photo of the page in motion/out/site/shots/.
// Then: node motion/tools/pack.mjs motion/out/site   and   node motion/build.mjs
import { fileURLToPath } from 'url';
import { createRequire } from 'module'; import fs from 'fs';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/')('playwright'); }
const here = fileURLToPath(new URL('.', import.meta.url)), out = here + '../out/site/'; fs.mkdirSync(out + 'shots', { recursive: true });
const J = JSON.parse(fs.readFileSync(here + 'site.json')), ask = process.argv.slice(2), names = ask[0] === 'all' ? Object.keys(J) : ask.filter(n => J[n] || console.log('Not in site.json: ' + n));
if (!names.length) { console.log('Say which graphics to record, or all. Names:\n' + Object.keys(J).join(' ')); process.exit(1); }
const b = await pw.chromium.launch(), src = fs.readFileSync(here + 'in-page.js', 'utf8');

const run=async n=>{const j=J[n];const p=await b.newPage({viewport:{width:j.vw||1440,height:j.vh||900}});try{await p.goto('https://www.milo.ai/'+(j.page||''),{waitUntil:'domcontentloaded'});if(!j.now)await p.waitForTimeout(1200);
 await p.evaluate(src);const get=`(()=>{try{return ${j.sel}}catch(e){return null}})()`;
 if(!j.now){if(j.y!=null){for(let s=0;s<j.y-1000;s+=1100){await p.evaluate(s=>scrollTo(0,s),s);await p.waitForTimeout(60)}await p.evaluate(s=>scrollTo(0,s),j.y)}else for(let k=0;k<30;k++){const d=await p.evaluate(`(()=>{const e=${get};if(!e)return [1100,1];const r=e.getBoundingClientRect();const d=r.top-Math.max(${j.top||95},(innerHeight-r.height)/2);return[Math.max(-1100,Math.min(1100,d)),Math.abs(d)>3]})()`);if(!d[1])break;await p.evaluate(d=>scrollBy(0,d),d[0]);await p.waitForTimeout(70)}}
 for(let k=0;!j.click&&k<80&&!(await p.evaluate('!!'+get));k++)await p.waitForTimeout(60);
 if(j.click){const L=p.locator(`button[aria-label^="${j.click}"]`).first();await p.waitForTimeout(700);await L.click({timeout:5000}).catch(e=>console.log(n,'click',e.message.slice(0,80)))}if(j.click)for(let k=0;k<80&&!(await p.evaluate('!!'+get));k++)await p.waitForTimeout(40);if(j.wait)await p.waitForTimeout(j.wait);
 if(j.re){const mid=async()=>{for(let k=0;k<30;k++){const d=await p.evaluate(`(()=>{const e=${get};if(!e)return 900;const r=e.getBoundingClientRect();return Math.max(-1100,Math.min(1100,r.top-Math.max(75,(innerHeight-r.height)/2)))})()`);if(Math.abs(d)<3)break;await p.evaluate(d=>scrollBy(0,d),d);await p.waitForTimeout(70)}};await mid();await p.waitForTimeout(1500);await mid();if(j.re>1){await p.evaluate(()=>scrollBy(0,-1500));await p.waitForTimeout(900);await mid()}}
 if(j.settle)await p.waitForTimeout(j.settle);
 for(let k=0;k<100&&!(await p.evaluate(`(${get})?.getBoundingClientRect().width>0`));k++)await p.waitForTimeout(40);
 if(j.scroll){const [to,ms]=j.scroll;await p.evaluate(([to,ms])=>{const a=scrollY,t=performance.now();const f=()=>{const k=Math.min(1,(performance.now()-t)/ms);scrollTo(0,a+(to-a)*k);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)},[to,ms])}
 if(j.shot!==0)setTimeout(async()=>{try{const box=await p.evaluate(`(()=>{const r=${get}.getBoundingClientRect();return{x:Math.max(0,r.left),y:Math.max(0,r.top),width:Math.min(1440,r.width),height:Math.min(900,r.height)}})()`);await p.screenshot({path:out + `shots/${n}.jpg`,type:'jpeg',quality:85,clip:box})}catch(e){}},(j.dur||4)*1000+150);
 const r=await p.evaluate(async({sel,dur,img,skip})=>{const root=(new Function('return '+sel))();if(!root)return{err:'no root'};return JSON.stringify(await __rec(root,{dur,img,skip:skip&&(new Function('e','return '+skip))}))},{sel:j.sel,dur:j.dur||4,img:j.img,skip:j.skip});
 if(r.err)return console.log(n,r.err);fs.writeFileSync(out + `${n}.json`,r);const o=JSON.parse(r);const c={};o.items.forEach(i=>c[i.t]=(c[i.t]||0)+1);console.log(n,o.w+'x'+o.h,'frames',o.frames,JSON.stringify(c),'clips',o.clips.length,'keys',o.items.reduce((a,i)=>a+i.n.length,0),Math.round(r.length/1024)+'KB')}catch(e){console.log(n,'ERR',e.message.slice(0,300))}finally{await p.waitForTimeout(700);await p.close()}};
const Q=names.slice();await Promise.all([0,1].slice(0,+process.env.PAR||2).map(async()=>{while(Q.length)await run(Q.shift())}));await b.close();
