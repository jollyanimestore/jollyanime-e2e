const { chromium } = require('@playwright/test');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const base = 'https://www.jollyanime.com';
  const dump = async (label) => {
    console.log(`\n===== ${label}: ${p.url()} | title=${await p.title()}`);
  };
  await p.goto(base, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(3000);
  await dump('HOME');
  console.log('generator:', await p.evaluate(() => document.querySelector('meta[name=generator]')?.content || (window.Shopify ? 'Shopify:' + window.Shopify.shop + ' theme=' + JSON.stringify(window.Shopify.theme) : 'unknown')));
  console.log(await p.locator('header').first().ariaSnapshot().catch(e => 'no header ' + e.message));
  console.log('--- footer');
  console.log((await p.locator('footer').first().ariaSnapshot().catch(e => e.message)).slice(0, 3000));
  console.log('--- main (first 4000)');
  console.log((await p.locator('main').first().ariaSnapshot().catch(e => e.message)).slice(0, 4000));
  console.log('--- dialogs/popups');
  console.log(await p.evaluate(() => [...document.querySelectorAll('[role=dialog],dialog,[class*=popup i],[class*=modal i],[id*=popup i]')].filter(e => e.offsetParent).map(e => e.tagName + '#' + e.id + '.' + e.className).slice(0, 10)));
  for (const path of ['/products.json?limit=3', '/collections.json?limit=10']) {
    const r = await p.request.get(base + path);
    console.log(`\n===== ${path} ${r.status()}`);
    const t = await r.text(); console.log(t.slice(0, 1500));
  }
  const pj = await (await p.request.get(base + '/products.json?limit=5')).json().catch(() => null);
  const handle = pj?.products?.find(x => x.variants.some(v => v.available))?.handle;
  console.log('available product handle:', handle);
  if (handle) {
    await p.goto(`${base}/products/${handle}`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2000);
    await dump('PRODUCT');
    console.log((await p.locator('main').first().ariaSnapshot()).slice(0, 5000));
    console.log('forms:', await p.evaluate(() => [...document.querySelectorAll('form[action*="/cart/add"]')].map(f => f.outerHTML.slice(0, 300))));
  }
  await p.goto(`${base}/search?q=naruto`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2000);
  await dump('SEARCH');
  console.log((await p.locator('main').first().ariaSnapshot()).slice(0, 3000));
  await p.goto(`${base}/cart`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500);
  await dump('CART');
  console.log((await p.locator('main').first().ariaSnapshot()).slice(0, 2000));
  const r404 = await p.goto(`${base}/this-page-does-not-exist-xyz`);
  await dump('404 status=' + r404.status());
  console.log((await p.locator('main').first().ariaSnapshot().catch(e => e.message)).slice(0, 1000));
  await b.close();
})();
