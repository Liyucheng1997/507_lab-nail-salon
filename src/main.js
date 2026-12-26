import './fonts.css'; import handUrl from './assets/hand.bin?url'; import { World } from './scene/world.js'; import { Game } from './game/game.js';
const w = await World.create(document.getElementById('gl'), handUrl); const g = new Game(w); window.__game = g;
let last = performance.now(), t = 0, slow = 0, n = 0;
function frame(dt) { t += dt; g.update(dt, t); w.update(dt, t); w.stage.render(t); }
window.__frame = (k = 1, dt = .05) => { for (let i = 0; i < k; i++) { t += dt; g.update(dt, t); w.update(dt, t); } w.stage.render(t); };
function loop(now) { requestAnimationFrame(loop); if (window.__hold) return; const raw = (now - last) / 1000; last = now; frame(Math.min(.05, raw)); if (document.visibilityState === 'visible' && raw < .5) { slow += raw; if (++n >= 90) { const a = slow / n; if (a > .027 && w.stage.q > .5) { w.stage.q *= .8; w.stage.resize(); } n = slow = 0; } } }
addEventListener('resize', () => w.stage.resize()); addEventListener('contextmenu', e => e.preventDefault());
frame(.016); document.getElementById('load').classList.add('off'); g.title(true); requestAnimationFrame(loop); window.__ready = true;
