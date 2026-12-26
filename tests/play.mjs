// 完整试玩第一位客人：片头 → 预约 → 修形 → 底色 → 彩绘 → 饰品 → 封层 → 成片
export default async (page, shot) => {
  const w = ms => page.waitForTimeout(ms), ev = (f, a) => page.evaluate(f, a), click = s => page.click(s, { timeout: 4000 });
  // 甲面 (u,v) -> 屏幕坐标
  const at = (u, v) => ev(([u, v]) => { const g = __game, n = g.nail, [x, y] = n.px(u, v), { p } = n.point(x, y); const q = n.mount.localToWorld(p.clone()).project(g.S.camera); return [(q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight]; }, [u, v]);
  const drag = async pts => { const p = []; for (const [u, v] of pts) p.push(await at(u, v)); await page.mouse.move(...p[0]); await page.mouse.down(); for (const q of p.slice(1)) await page.mouse.move(...q, { steps: 10 }); return p; };
  await w(1500); await shot('01title'); await click('[data-a=go]'); await w(700); await shot('02board'); await click('.card.now'); await w(4200); await shot('03intro'); await click('[data-go]'); await w(1700);
  let pts = []; for (let i = 0; i < 4; i++) pts.push([-.9, .85], [.9, .92]); await drag(pts.slice(0, 5)); await shot('04file'); for (let i = 0; i < 9; i++) { if (await ev(() => __game.nail.prog >= 1)) break; for (const q of [[-.9, .85], [.9, .9]]) await page.mouse.move(...await at(...q), { steps: 5 }); } await page.mouse.up(); console.log('修形进度', await ev(() => __game.nail.prog));
  await click('[data-copy]'); await w(2900); await click('[data-next]'); await w(1500); await click('[data-c="#f4c9cf"]');
  await drag([[-.5, .02], [-.5, 1]]); await shot('05brush'); await page.mouse.up(); for (const u of [0, .55]) { await drag([[u, .02], [u, 1]]); await page.mouse.up(); } await w(900); console.log('底色', await ev(() => __game.nail.baseC)); await shot('06base');
  await click('[data-copy]'); await w(900); await shot('07copy'); await w(2600); await click('[data-next]'); await w(1500); await shot('08art');
  await drag([[.1, .62], [.1, .86]]); await w(150); await shot('09flower'); await page.mouse.up(); await drag([[-.5, .3]]); await page.mouse.up(); await w(600);
  await click('[data-t=s]'); await click('[data-k=vine]'); await drag([[.8, .1], [.3, .3], [-.6, .5], [-.5, .9]]); await page.mouse.up(); await w(300); await shot('10vine'); await click('[data-t=p]'); await click('[data-k=ombre]'); await w(300); await shot('11pattern');
  await page.keyboard.press('Control+z'); await page.keyboard.press('4'); await w(1100); await click('[data-t=m]'); await click('.grid [data-k=sakura]'); await drag([[0, .5]]); await page.mouse.up(); await w(600);
  await click('[data-next]'); await w(1500); await drag([[0, .15]]); await page.mouse.up(); await w(200); await click('[data-l=甲根月牙]'); await w(700); await shot('12decor'); await click('[data-next]'); await w(1700); await shot('13top'); await click('[data-next]'); await w(2700); await shot('14lamp'); await w(7500); await shot('15finale'); console.log(JSON.stringify(await ev(() => __game.R))); await click('[data-a=photo]'); await w(2300); await shot('16photo'); console.log('q', await ev(() => __game.S.q));
};
