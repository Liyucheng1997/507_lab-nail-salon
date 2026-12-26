// 各界面与照灯镜头
export default async (page, shot) => { const w = ms => page.waitForTimeout(ms), ev = (f, a) => page.evaluate(f, a);
 await ev(async () => { const { ORDERS } = await import('/src/game/clients.js'); ORDERS.forEach((o, i) => { if (i < 11) __game.save.done[o.id] = 3 + i % 3; }); __game.board(); }); await w(700); await shot('board');
 await ev(async () => { const { ORDERS } = await import('/src/game/clients.js'); __game.intro(ORDERS[7]); }); await w(4200); await shot('intro');
 await ev(async () => { const { ORDERS } = await import('/src/game/clients.js'); const { DESIGNS, applyDesign } = await import('/src/game/designs.js'); __game.work(); applyDesign(__game.w.nails, DESIGNS[7]); __game.nails5((n, i) => { n.prog = 1; __game.chip(i); }); __game.artTab = 'p'; __game.step(2); }); await w(2400); await shot('art');
 await ev(() => __game.step(3)); await w(1600); await page.mouse.move(700, 420); await w(200); await shot('decor'); await ev(() => __game.cure()); await w(2900); await shot('lamp'); await w(6500); await shot('fin'); }
