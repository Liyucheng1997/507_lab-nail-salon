// 成套设计：片头展示、灵感册、自由创作起稿都用它。每枚指甲 {fin,c,c2,cat,ops,dec,matte}
import { runOp } from '../art/paint.js';
import { placeDecor } from '../scene/decor.js';
import { SHAPES, TEX_W, TEX_H } from '../scene/nail.js';
import { alpha, GOLD, SILVER } from '../art/colors.js';
const m = (k, x, y, s, r = 0, c, seed = 3, o = {}) => ({ t: 'motif', k, x, y, s, r, c, seed, ...o }), pt = (k, c, seed = 2, c2, o) => ({ t: 'pattern', k, c, c2, seed, o }), st = (k, uv, c, s = 1, seed = 4, met = false) => ({ t: 'stroke', k, uv, c, s, seed, met }), d = (k, x, y, s = 1, r = 0, c) => ({ k, x, y, s, r, c });
// 甲根弧线一圈小饰
export const arc = (k, n, v, s, c, k2) => Array.from({ length: n }, (_, i) => { const u = -0.72 + 1.44 * i / (n - 1); return d(k2 && i % 2 ? k2 : k, u, v + .13 * u * u * -1 + .055, s, 0, c); });

export const DESIGNS = [
  { id: 'chunying', name: '春樱', shape: 'almond', ext: .5, bg: '#d9c3c4', nails: [
    { fin: 'jelly', c: '#f4c9cf', ops: [pt('french', '#fbf3ee', 2, null, { dep: .2 })] },
    { fin: 'cream', c: '#f6dfdc', c2: '#eea9b4', ops: [m('sakura', .3, .74, 3.6, .3, '#f7c3ce', 5), m('sakura', -.55, .47, 2.4, 1, '#f3aebb', 8), m('sakura', .62, .33, 1.4, 2, '#f8d3da', 9), st('dots', [[-.4, .74], [-.62, .82]], '#ffffff', .5)] },
    { fin: 'jelly', c: '#f4c9cf', ops: [st('foil', [[-.3, .2], [.3, .25]], GOLD, .8, 6), st('foil', [[.2, .85]], GOLD, .6, 7)], dec: [d('pearl', 0, .12, 1), d('bead', -.36, .13, 1), d('bead', .36, .13, 1)] },
    { fin: 'cream', c: '#f6dfdc', c2: '#eea9b4', ops: [st('vine', [[-.85, .2], [-.3, .4], [.35, .52], [.2, .78], [-.4, .95]], '#f3aebb', 3.6, 5)], dec: [d('flower', .30, .30, .92, .4, '#f8dfe2')] },
    { fin: 'pearl', c: '#f3cfd2' }] },
  { id: 'shuimo', name: '水墨青瓷', shape: 'oval', ext: .42, bg: '#c4cec8', nails: [
    { fin: 'cream', c: '#cfdcd4', ops: [st('ink', [[-.5, .75], [.2, .85]], '#2a3a34', 1.4, 3), st('foil', [[.3, .7]], GOLD, .7, 2)] },
    { fin: 'cream', c: '#eef0ea', ops: [pt('mount', '#27443c', 5)] },
    { fin: 'cream', c: '#a9c6ba', ops: [st('liner', [[-.9, .3], [-.2, .42], [.4, .34], [.95, .5]], GOLD, 1, 2, true), st('foil', [[-.5, .36], [.4, .4]], GOLD, .7, 8)] },
    { fin: 'cream', c: '#eef0ea', ops: [m('bamboo', .25, .55, 9, .12, '#24302b', 6)], dec: [d('bead', -.55, .16, 1)] },
    { fin: 'jelly', c: '#7da897', ops: [st('foil', [[0, .85]], GOLD, .8, 4)] }] },
  { id: 'yexing', name: '夜航星', shape: 'coffin', ext: .8, bg: '#8d96ad', nails: [
    { fin: 'cateye', c: '#27357a', cat: [.5, .1, .16, .3, '#b9c9ff'] },
    { fin: 'cateye', c: '#1b2560', cat: [-.6, .1, .18, .4, '#a9b8ff'], ops: [m('star', .25, .72, 3.6, .1, SILVER, 1, { met: true }), m('star', -.4, .42, 1.8, .1, SILVER, 1, { met: true })] },
    { fin: 'shimmer', c: '#16254a', ops: [pt('galaxy', '#1a2760', 7)], dec: [d('moon', -.1, .56, 1.5, .3, SILVER), d('round', .45, .7, .7), d('round', .5, .4, .45)] },
    { fin: 'chrome', c: '#c9cfdd', dec: arc('round', 5, .1, .78) },
    { fin: 'cateye', c: '#27357a', cat: [.2, .1, .16, .3, '#b9c9ff'], ops: [st('dust', [[0, .9], [0, .75]], SILVER, 1.6, 3)] }] },
  { id: 'kaiting', name: '庭上', shape: 'squoval', ext: .24, bg: '#cbbdb2', nails: [0, 1, 2, 3, 4].map(i => ({ fin: 'jelly', c: '#e3bfae', ops: [pt('french', '#fbf6ef', 2, null, { dep: .17, line: i === 3 })] })) },
  { id: 'huajia', name: '花嫁', shape: 'almond', ext: .55, bg: '#d6cfc6', nails: [
    { fin: 'pearl', c: '#f3e9e2', dec: arc('pearl', 5, .08, .55) },
    { fin: 'jelly', c: '#f2d8cf', ops: [pt('ombre', '#fdfaf5'), m('lace', 0, .60, 5.2, 0, '#ffffff', 2)], dec: [d('bead', 0, .55, .8)] },
    { fin: 'cream', c: '#f8efe9', dec: [d('flower', -.12, .5, 1.25, .2, '#fdf6f0'), d('pearl', .5, .74, .8), d('pearl', .3, .86, .55), d('bead', .62, .3, .8), d('pearl', -.55, .22, .6)] },
    { fin: 'jelly', c: '#f2d8cf', ops: [pt('french', '#fdfaf5', 1, null, { dep: .3 }), m('lace', 0, .69, 5.2, 0, '#ffffff', 2)], dec: [d('drop', 0, .2, 1), ...[-.42, .42].map(u => d('pearl', u, .15, .5))] },
    { fin: 'aurora', c: '#f3e9ee' }] },
  { id: 'hongshan', name: '赤山茶', shape: 'oval', ext: .36, bg: '#c9a79a', nails: [
    { fin: 'cream', c: '#a80f2c', ops: [st('foil', [[-.4, .16], [.3, .2]], GOLD, .8, 9)] },
    { fin: 'cream', c: '#a80f2c' },
    { fin: 'cream', c: '#f3e6d6', ops: [m('leafy', -.75, .42, 3.6, -.9, '#3f6b4c', 4), m('leafy', .72, .72, 3.2, 1.9, '#4a7755', 6), m('camellia', .05, .56, 4.9, .2, '#bd1f37', 6)] },
    { fin: 'cream', c: '#a80f2c', ops: [m('crane', 0, .66, 4.6, 0, GOLD, 2)], dec: arc('bead', 5, .08, .9) },
    { fin: 'cream', c: '#f3e6d6', ops: [pt('french', '#a80f2c', 2, null, { dep: .3 })] }] },
  { id: 'anye', name: '暗房', shape: 'squoval', ext: .14, bg: '#9a9c99', nails: [
    { fin: 'cream', c: '#1b1b1f', matte: 1 }, { fin: 'cream', c: '#1b1b1f', matte: 1, ops: [st('liner', [[.45, 0], [.45, 1.05]], SILVER, .8, 1, true)] }, { fin: 'chrome', c: '#aeb4bb' }, { fin: 'cream', c: '#1b1b1f', matte: 1, ops: [pt('check', '#d8d8d4')] }, { fin: 'cream', c: '#1b1b1f', matte: 1, dec: [d('star', 0, .5, .9, .2, SILVER)] }] },
  { id: 'shenhai', name: '深海回声', shape: 'stiletto', ext: .75, bg: '#9dbac0', nails: [
    { fin: 'aurora', c: '#7cc0c6' }, { fin: 'jelly', c: '#7fc3c8', ops: [m('wave', 0, .62, 8, 0, '#1b6a8a', 5)], dec: [d('pearl', .1, .22, .8), d('pearl', -.35, .16, .5)] },
    { fin: 'cateye', c: '#0e6472', cat: [.9, .06, .17, .5, '#a4f3ee'], dec: [d('butterfly', 0, .5, 1.1, .3, '#cfeef2')] },
    { fin: 'aurora', c: '#a9d8e6', ops: [st('dust', [[-.3, .1], [.2, .18], [0, .3]], SILVER, 1.8, 5)], dec: arc('round', 5, .08, .62, '#bfeaf2', 'pearl') }, { fin: 'cateye', c: '#0e6472', cat: [.4, .06, .17, .4, '#a4f3ee'] }] },
  { id: 'diancui', name: '点翠', shape: 'stiletto', ext: .7, bg: '#a7bdb6', nails: [
    { fin: 'cream', c: '#0f5f78', ops: [m('crane', 0, .6, 5.2, 0, GOLD, 2)] },
    { fin: 'pearl', c: '#137a8c', ops: [m('peony', .2, .42, 4.8, .3, '#d25a7f', 4), m('leafy', -.6, .7, 3.4, .5, '#2f7a5e', 3)], dec: [d('bead', .1, .82, .8)] },
    { fin: 'cateye', c: '#0d5a78', cat: [0, .05, .2, .5, '#8fe6ee'], dec: [d('butterfly', 0, .5, 1.15, 0, '#bfe9f4'), d('drop', 0, .15, .9, Math.PI, '#ff4a63')] },
    { fin: 'cream', c: '#0f5f78', ops: [st('liner', [[-.95, .62], [-.3, .5], [0, .36], [.3, .5], [.95, .62]], GOLD, 1, 1, true), pt('vfrench', '#f4e7cf')], dec: [d('ring', 0, .3, .8), d('round', 0, .3, .8, 0, '#ff5a70')] },
    { fin: 'chrome', c: '#ecd097' }] },
  { id: 'xiaoxiang', name: '周末小香', shape: 'square', ext: .3, bg: '#d5c3bd', nails: [
    { fin: 'cream', c: '#f3e1dc', dec: [d('bow', 0, .42, 1, 0, '#1d1d20')] }, { fin: 'cream', c: '#efc6c6', matte: 1, ops: [pt('tweed', '#e29aa4', 3, '#fbf4ec')] }, { fin: 'cream', c: '#f3e1dc', ops: [m('cherry', 0, .52, 4.4, 0, '#b8102a', 2)] }, { fin: 'cream', c: '#efc6c6', matte: 1, ops: [pt('tweed', '#e29aa4', 6, '#fbf4ec')], dec: [{ k: 'chain', uv: [[-.95, .36], [-.4, .27], [.4, .27], [.95, .36]], c: GOLD, s: 1 }, d('pearl', 0, .26, .9)] }, { fin: 'cream', c: '#a80f2c' }] },
];

export function paintBase(nail, o) { // {c} 纯色 或 {c,c2} 渐变
  const x = nail.base.x; x.save(); x.globalCompositeOperation = 'source-over'; if (o.c2) { const g = x.createLinearGradient(0, nail.px(0, .12)[1], 0, nail.px(0, 1)[1]); g.addColorStop(0, o.c); g.addColorStop(1, o.c2); x.fillStyle = g; } else x.fillStyle = o.c; x.fillRect(0, 0, TEX_W, TEX_H); x.restore();
}
export const catSet = (nail, c) => { const u = nail.material.userData.u; u.uCatP.value.set(c[0], c[1], c[2], c[3]); if (c[4]) u.uCatC.value.set(c[4]); nail.cat = c; };
export function applyNail(nail, n) {
  nail.clear(); nail.decor.clear(); nail.setFinish(n.fin || 'cream'); if (n.c) paintBase(nail, n); if (n.cat) catSet(nail, n.cat);
  nail.material.userData.u.uMatte.value = n.matte || 0; nail.baseC = n.c || null; nail.baseC2 = n.c2 || null; nail.matte = !!n.matte;
  nail.ops = JSON.parse(JSON.stringify(n.ops || [])); nail.decs = JSON.parse(JSON.stringify(n.dec || []));
  nail.ops.forEach(o => runOp(nail, o)); nail.decs.forEach(o => placeDecor(nail, o)); nail.touch();
}
export function applyDesign(nails, D) { nails.forEach((n, i) => { n.setShape(SHAPES[D.shape], D.ext * (i === 0 ? .8 : i === 4 ? .9 : 1)); n.shapeKey = D.shape; applyNail(n, D.nails[i]); }); }
