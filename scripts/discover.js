const { chromium, devices } = require('@playwright/test');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext();
  const p = await ctx.newPage();
  const base = 'https://jollyanime.com';
  const snap = async (sel, n = 3000) => (await p.locator(sel).first().ariaSnapshot().catch(e => 'ERR ' + e.message)).slice(0, n);
  const pj = await (await p.request.get(base + '/products.json?limit=60')).json();
  let handle;
  for (const prod of pj.products) {
    const js = await (await p.request.get(`${base}/products/${prod.handle}.js`)).json();
    if (js.available && js.variants.length === 1) { handle = prod.handle; break; }
  }
  console.log('HANDLE', handle);
  await p.goto(`${base}/products/${handle}`); await p.waitForTimeout(3000);
  console.log('modal visible?', await p.locator('.ua-modal-box').isVisible(), await p.locator('#jaModalTitle').textContent().catch(()=>null));
  console.log('modal container:', await p.evaluate(() => { const e = document.querySelector('.ua-modal-box'); let x = e; for (let i=0;i<3&&x;i++) x = x.parentElement; return x ? x.outerHTML.slice(0, 600) : null; }));
  if (await p.locator('#jaModalClose').isVisible()) await p.locator('#jaModalClose').click();
  console.log('===== PDP', p.url(), await p.title());
  console.log(await snap('main', 6000));
  console.log('cart count before:', await p.getByRole('link', { name: /^Cart/ }).first().getAttribute('aria-label').catch(()=>null), await p.getByRole('link', { name: /^Cart/ }).first().textContent());
  await p.getByRole('button', { name: /add to cart/i }).first().click();
  await p.waitForTimeout(3000);
  console.log('after add url', p.url());
  console.log('cart link after:', await p.getByRole('link', { name: /^Cart/ }).first().evaluate(e => e.getAttribute('aria-label') + ' | ' + e.textContent.trim()));
  console.log('dialogs after add:', await p.evaluate(() => [...document.querySelectorAll('[role=dialog],dialog,aside,[class*=drawer i]')].filter(e => e.offsetParent || e.open).map(e => e.tagName + '#' + e.id + '.' + e.className + ' :: ' + e.innerText.slice(0, 300))));
  await p.goto(`${base}/cart`); await p.waitForTimeout(2000);
  console.log('===== CART WITH ITEM');
  console.log(await snap('main', 4000));
  console.log('cart inputs:', await p.evaluate(() => [...document.querySelectorAll('main input, main button, main a[href*="change"]')].map(e => e.outerHTML.slice(0, 250)).slice(0, 25)));
  const co = p.getByRole('button', { name: /check ?out/i }).or(p.getByRole('link', { name: /check ?out/i })).first();
  await co.click().catch(e => console.log('checkout click err', e.message));
  await p.waitForTimeout(6000);
  console.log('===== AFTER CHECKOUT', p.url(), await p.title());
  await p.goto(base); await p.waitForTimeout(2000);
  if (await p.locator('#jaModalClose').isVisible()) await p.locator('#jaModalClose').click();
  for (const name of ['Mascot Costumes', 'Shop']) {
    await p.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name }).click();
    await p.waitForTimeout(800);
    console.log(`===== MENU ${name} expanded=`, await p.getByRole('button', { name }).getAttribute('aria-expanded'));
    console.log(await snap('header', 2500).then(s => s.split('\n').filter(l => !/listitem:$|button ".* [A-Z]{3} /.test(l)).slice(0, 60).join('\n')));
    await p.keyboard.press('Escape');
  }
  await p.goto(base + '/pages/quote'); await p.waitForTimeout(2000);
  console.log('===== QUOTE', await p.title()); console.log(await snap('main', 2500));
  await p.goto(base + '/collections/all'); await p.waitForTimeout(2000);
  console.log('===== COLLECTION', await p.title()); console.log(await snap('main', 2500));
  await p.goto(base + '/search?q=zzqxwv123'); await p.waitForTimeout(1500);
  console.log('===== EMPTY SEARCH'); console.log(await snap('main', 800));
  const m = await b.newContext({ ...devices['Pixel 7'] }); const mp = await m.newPage();
  await mp.goto(base); await mp.waitForTimeout(2500);
  console.log('===== MOBILE HEADER'); console.log((await mp.locator('header').first().ariaSnapshot()).split('\n').filter(l => !/listitem:$|button ".* [A-Z]{3} /.test(l)).slice(0, 50).join('\n'));
  console.log('mobile visible buttons:', await mp.evaluate(() => [...document.querySelectorAll('header button, header a')].filter(e => e.offsetParent).map(e => (e.getAttribute('aria-label') || e.textContent.trim()).slice(0, 40))));
  await b.close();
})();
