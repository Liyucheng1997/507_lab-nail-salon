// 用法: node tools/shot.mjs <url> <out前缀> [每步js文件]   无头 Chrome 截图（不碰真实鼠标）
import { chromium } from 'playwright';
const [,, url, out, js, w='1600', h='900'] = process.argv;
const b = await chromium.launch({ channel:'chrome', headless:true, args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--mute-audio'] });
const page = await b.newPage({ viewport:{ width:+w, height:+h } });
await page.addInitScript(() => {
  let el = null; const fire = () => setTimeout(() => document.dispatchEvent(new Event('pointerlockchange')));
  Object.defineProperty(Document.prototype, 'pointerLockElement', { configurable: true, get: () => el });
  Element.prototype.requestPointerLock = function () { el = this; fire(); return Promise.resolve(); };
  Document.prototype.exitPointerLock = function () { if (el) { el = null; fire(); } };
});
const seen = new Set();
page.on('console', m => { const t=m.text(); if (['error','warning','log'].includes(m.type()) && !t.includes('[vite]') && !seen.has(t)) { seen.add(t); console.log(m.type()+':', t.slice(0,1500)); } });
let dead=false; page.on('pageerror', e => { dead=true; console.log('PAGEERROR', e.message, (e.stack||'').slice(0,800)); });
await page.goto(url, { waitUntil:'load' });
for (let i=0;i<100&&!dead;i++){ if (await page.evaluate('window.__ready===true')) break; await page.waitForTimeout(150); if(i===99) dead=true; }
if (dead) { console.log('!! not ready'); await b.close(); process.exit(1); }
const shot = async n => { await page.screenshot({ path: `${out}${n?'-'+n:''}.png` }); };
if (js) { const mod = await import('file:///'+js.replace(/\\/g,'/')); await mod.default(page, shot); }
else { await page.waitForTimeout(500); await shot(''); }
await b.close();
