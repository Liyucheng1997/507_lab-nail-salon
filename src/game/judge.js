// 评审：甲型 / 配色 / 题意 / 层次 / 工艺，各 0-100
import { dist, lab } from '../art/colors.js';
const cl = v => Math.max(0, Math.min(1, v)), avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
export function facts(nails) {
  return nails.map(n => ({ shape: n.shapeKey || 'natural', ext: n.ext, fin: n.finish, c: n.baseC, c2: n.baseC2, matte: n.matte, ops: n.ops, dec: n.decs, done: !!n.baseC,
    tags: [...n.ops.map(o => o.k), ...n.decs.map(o => o.k), ...(n.finish === 'chrome' && n.baseC ? ['chrome'] : [])],
    load: n.ops.reduce((s, o) => s + (o.t === 'pattern' ? (['french', 'vfrench', 'ombre', 'aura'].includes(o.k) ? .5 : 2) : o.t === 'motif' ? Math.min(1.6, .4 + o.s / 4) : .8), 0) + n.decs.reduce((s, o) => s + (['flower', 'butterfly', 'bow'].includes(o.k) ? 1.4 : .3), 0) }));
}
export function judge(nails, o) {
  const F = facts(nails), w = o.want, notes = []; const say = (k, v, t) => notes.push({ k, v, t });
  // 甲型
  const sh = avg(F.map(f => w.shape.includes(f.shape) ? 1 : f.shape === 'natural' ? .4 : .3)), ex = avg(F.map(f => { const d = f.ext < w.ext[0] ? w.ext[0] - f.ext : f.ext > w.ext[1] ? f.ext - w.ext[1] : 0; return cl(1 - d * 2.6); }));
  const s1 = sh * .55 + ex * .45; if (sh > .9 && ex > .9) say('shape', 1, '形状和长度正合适。'); else if (ex < .7) say('shape', -1, avg(F.map(f => f.ext)) > w.ext[1] ? '长了，日常会碍事。' : '再长一点才够味道。'); else if (sh < .7) say('shape', -1, '甲型和想象的不一样。');
  // 配色
  const cs = []; F.forEach(f => { if (f.c) cs.push([f.c, 3]); if (f.c2) cs.push([f.c2, 2]); f.ops.forEach(p => { if (p.c && !['erase', 'leafy'].includes(p.k)) cs.push([p.c, p.met ? .4 : 1]); }); });
  let W = 0, S = 0; cs.forEach(([c, k]) => { const d = Math.min(...w.pal.map(p => dist(p, c))); const v = cl(1.25 - d * 5.2); W += k; S += v * k; }); let s2 = W ? S / W : 0;
  const baseLabs = F.filter(f => f.c).map(f => lab(f.c)); if (w.must && !F.some(f => f.c && dist(w.must, f.c) < .13)) { s2 *= .6; say('color', -1, '少了最想要的那个颜色。'); }
  if (w.noDark && baseLabs.some(l => l[0] < .45)) { s2 *= .7; say('color', -1, '有的颜色太重了。'); }
  const hues = []; F.forEach(f => { if (!f.c) return; const [, a, b] = lab(f.c); if (Math.hypot(a, b) < .04) return; const h = Math.atan2(b, a); if (!hues.some(x => Math.abs(Math.atan2(Math.sin(x - h), Math.cos(x - h))) < .6)) hues.push(h); }); if (hues.length > 3) { s2 *= .85; say('color', -1, '颜色有点多，眼睛不知道看哪里。'); } if (s2 > .8) say('color', 1, '这个配色，一眼就是我要的。'); else if (s2 < .5) say('color', -1, '颜色跑偏了。');
  // 题意
  const tags = F.flatMap(f => f.tags), hit = w.any.filter(t => tags.includes(t)), on = F.filter(f => f.tags.some(t => w.any.includes(t))).length, bo = w.bonus.filter(t => tags.includes(t)).length; let s3 = hit.length ? .62 + Math.min(.18, on * .07) + Math.min(.2, bo * .09) : Math.min(.35, bo * .12);
  if (w.fin) { const k = F.filter(f => f.c && w.fin.includes(f.fin)).length; s3 = s3 * .75 + cl(k / 2) * .25; if (k >= 2 && ['cateye', 'chrome', 'aurora'].some(x => w.fin.includes(x) && F.some(f => f.fin === x))) say('theme', 1, '甲油的光泽选得真好。'); }
  if (w.needBoth && !w.needBoth.every(t => tags.includes(t))) s3 *= .8; if (w.matte) { const m = avg(F.map(f => f.matte ? 1 : 0)); s3 = s3 * .75 + cl(m * 1.4) * .25; if (m < .5) say('theme', -1, '说好的磨砂呢。'); }
  if (w.noGem && F.some(f => f.dec.some(d => !['bead', 'star'].includes(d.k)))) { s3 *= .6; say('theme', -1, '我说过不要钻的。'); } if (w.no && tags.some(t => w.no.includes(t))) { s3 *= .6; say('theme', -1, '花就不必了吧。'); } if (!hit.length) say('theme', -1, '最想要的图案没有出现。'); else if (s3 > .85) say('theme', 1, '我说的每一样你都记得。');
  // 层次：轻重与呼吸
  const loads = F.map(f => f.load), tot = loads.reduce((a, b) => a + b, 0), [lo, hi] = w.rich; const den = tot < lo ? cl(tot / Math.max(lo, 1)) : tot > hi ? cl(1 - (tot - hi) / (hi * 1.2 + 3)) : 1; const sig = new Set(F.map(f => (f.c || '') + f.fin + f.tags.slice().sort().join())).size, mx = Math.max(...loads), sp = mx - Math.min(...loads);
  const varr = hi <= 6 ? (sig <= 3 ? 1 : .85) : [0, .45, .85, 1, 1, .92][sig], foc = tot < 1 ? .6 : cl(.45 + sp / 3), over = Math.max(...loads) > 6.5 ? .8 : 1; let s4 = (den * .45 + varr * .3 + foc * .25) * over; if (w.blank) { const b = F.filter(f => f.load < .8).length; s4 = s4 * .8 + cl(b / 2) * .2; if (b >= 2) say('comp', 1, '留白留得好。'); else say('comp', -1, '太满了，没有喘气的地方。'); }
  if (tot > hi * 1.3 && tot > hi + 2) say('comp', -1, '堆得多了些。'); else if (tot < lo * .6) say('comp', -1, '还可以再丰富一点。'); else if (sig >= 3 && foc > .8) say('comp', 1, '五根手指有主有次，越看越耐看。'); else if (sig === 1 && hi > 6) say('comp', -1, '每根手指都一样，少了点惊喜。');
  // 工艺
  const s5 = avg(F.map(f => f.done ? 1 : 0)) * .8 + .2 * (F.every(f => f.shape !== 'natural' || w.shape.includes('natural')) ? 1 : .3); if (s5 > .95) say('craft', 1, '边缘干干净净。'); else say('craft', -1, '有的指甲还没涂好。');
  const parts = { 甲型: s1, 配色: s2, 题意: s3, 层次: s4, 工艺: s5 }, score = Math.round((s1 * .18 + s2 * .24 + s3 * .27 + s4 * .19 + s5 * .12) * 100), stars = score >= 88 ? 5 : score >= 76 ? 4 : score >= 62 ? 3 : score >= 45 ? 2 : 1;
  const good = notes.filter(n => n.v > 0), bad = notes.filter(n => n.v < 0); return { parts: Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, Math.round(cl(v) * 100)])), score, stars, line: stars >= 4 ? o.love : stars === 3 ? o.ok : o.meh, notes: stars >= 4 ? [...good.slice(0, 2), ...bad.slice(0, 1)] : [...bad.slice(0, 2), ...good.slice(0, 1)] };
}
