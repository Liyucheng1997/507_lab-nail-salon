// 色彩：OKLab 运算 + 甲油色卡
export const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export const rgb2hex = c => '#' + c.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055;
export function rgb2lab(c) {
  const [r, g, b] = c.map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
export function lab2rgb([L, a, b]) {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => gam(Math.max(0, v)));
}
export const lab = h => rgb2lab(hex2rgb(h));
export const mixc = (a, b, t) => { const A = lab(a), B = lab(b); return rgb2hex(lab2rgb(A.map((v, i) => v + (B[i] - v) * t))); };
// 明度、彩度倍率、色相旋转(度)
export function tone(h, dL = 0, kC = 1, dH = 0) { const [L, a, b] = lab(h), C = Math.hypot(a, b) * kC, H = Math.atan2(b, a) + dH * Math.PI / 180; return rgb2hex(lab2rgb([Math.min(.99, Math.max(.05, L + dL)), C * Math.cos(H), C * Math.sin(H)])); }
export const alpha = (h, a) => { const c = hex2rgb(h).map(v => Math.round(v * 255)); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
export const dist = (a, b) => { const A = Array.isArray(a) ? a : lab(a), B = Array.isArray(b) ? b : lab(b); return Math.hypot((A[0] - B[0]) * .8, (A[1] - B[1]) * 1.5, (A[2] - B[2]) * 1.5); };

export const GOLD = '#f2cd86', SILVER = '#e6e9ee', ROSEGOLD = '#efb9a0';
// 色卡：名字取自传统色与意象
export const POLISH = [
  ['蔻丹红', '#a80f2c'], ['朱砂', '#cf3a24'], ['石榴汁', '#7a1026'], ['樱吹雪', '#f4c9cf'], ['蜜桃', '#f2a48e'], ['玫瑰灰', '#c4868a'],
  ['豆沙', '#b5736a'], ['裸茶', '#d9b49c'], ['杏仁奶', '#efdccb'], ['珍珠白', '#f5f1ea'], ['月白', '#dce6ea'], ['藕荷', '#cdb3c9'],
  ['丁香', '#a994cf'], ['黛紫', '#4b2f54'], ['天青', '#9cc4c8'], ['雀蓝', '#12707f'], ['海盐', '#5d8fb8'], ['子夜蓝', '#16254a'],
  ['抹茶', '#a9b98a'], ['松针', '#1e4a3b'], ['琥珀', '#b5651d'], ['奶油黄', '#f3dc9a'], ['烟灰', '#8d8f92'], ['墨', '#17171a'],
].map(([name, hex]) => ({ name, hex }));
export const polishName = h => { let b = null, d = 9; for (const p of POLISH) { const k = dist(p.hex, h); if (k < d) { d = k; b = p; } } return b.name; };
