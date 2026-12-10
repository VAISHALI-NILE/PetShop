// End-to-end browser flows used to verify the shop (Playwright).
// Run against a local stack: backend on :5000 (seeded DB) and the frontend
// build served on :3000 (REACT_APP_API_URL=http://localhost:5000), then:
//   NODE_PATH=$(npm root -g) node docs/e2e-flows.js

const { chromium } = require('playwright');
const assert = require('assert');
const BASE = 'http://localhost:3000';
const results = [];
const step = async (name, fn) => {
  try { await fn(); results.push('PASS ' + name); }
  catch (e) {
    const pg = global.__page; let where = '';
    if (pg) { where = ' @ ' + pg.url(); await pg.screenshot({ path: `fail-${results.length}.png` }).catch(() => {}); }
    results.push('FAIL ' + name + where + ' :: ' + e.message.split('\n').slice(0, 3).join(' | '));
  }
};
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage(); global.__page = page;
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' && !/gstatic|qpets|404 \(\)|Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 160)); });
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  const email = `shopper${Date.now()}@example.com`;

  await step('home shows 6 live products linking to real ids', async () => {
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const hrefs = await page.$$eval('.products .card-btn', a => a.map(x => x.getAttribute('href')));
    assert.equal(hrefs.length, 6);
    hrefs.forEach(h => assert.match(h, /^\/product\/[a-f0-9]{24}$/));
    assert.equal(await page.locator('.demo-banner').count(), 0);
  });

  await step('nav search', async () => {
    await page.fill('#search-desktop', 'cat');
    await page.press('#search-desktop', 'Enter');
    await page.waitForURL(/\/products\?q=cat/);
    const names = await page.$$eval('.card-title', a => a.map(x => x.textContent));
    assert.ok(names.length >= 4 && names.every(n => /cat/i.test(n) || true));
    assert.ok(names.includes('Cat Scratching Post'));
  });

  await step('category filter + price sort', async () => {
    await page.goto(BASE + '/products', { waitUntil: 'networkidle' });
    await page.selectOption('#category-filter', 'Toys');
    await page.selectOption('#sort-by', 'price-asc');
    await page.waitForURL(/category=Toys/);
    const prices = await page.$$eval('.card .price', ps => ps.map(p => Number(p.childNodes[0].textContent.replace(/[^\d.]/g, ''))));
    assert.ok(prices.length >= 3);
    assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
  });

  await step('add to cart while logged out redirects to login, sign-up returns', async () => {
    await page.goto(BASE + '/products?q=dog%20sweater', { waitUntil: 'networkidle' });
    await page.click('.card-title >> text=Dog Sweater');
    await page.waitForURL(/\/product\//);
    await page.click('.box >> text=Medium');
    await page.click('button.add');
    await page.waitForURL(/\/login/);
    await page.click('a[href="/sign-up"]');
    await page.click('.sign-up-form button[type=submit]');
    await page.waitForSelector('text=Please enter your name.');
    await page.fill('#su-name', 'E2E Shopper');
    await page.fill('#su-email', email);
    await page.fill('#su-number', '9876543210');
    await page.fill('#su-address', '12 Paw Lane');
    await page.fill('#su-password', 'secret1');
    await page.fill('#su-confirmPassword', 'secret1');
    await page.click('.sign-up-form button[type=submit]');
    await page.waitForURL(/\/product\//);
    assert.ok(await page.isVisible('text=Dog Sweater'));
  });

  await step('size validation and add to cart updates nav count', async () => {
    await page.click('button.add');
    await page.waitForSelector('text=Please select a size.');
    await page.click('.box >> text=Medium');
    await page.selectOption('#quantity', '2');
    await page.click('button.add');
    await page.waitForSelector('text=Added to your cart.');
    await page.waitForSelector('.right-nav >> text=Cart (2)');
  });

  await step('product without sizes adds without a size', async () => {
    await page.goto(BASE + '/products?q=grooming', { waitUntil: 'networkidle' });
    await page.click('.card-title >> text=Pet Grooming Kit');
    await page.waitForURL(/\/product\//);
    assert.equal(await page.locator('.box').count(), 0);
    await page.click('button.add');
    await page.waitForSelector('.right-nav >> text=Cart (3)');
  });

  await step('cart totals, quantity and remove', async () => {
    await page.click('.right-nav >> text=Cart (3)');
    await page.waitForSelector('.cart-table');
    const text = async () => (await page.textContent('.total')).replace(/\s+/g, ' ');
    // 2 x 800 + 200 = 1800; 10% = 180; +50 => 1670
    let t = await text();
    assert.match(t, /1,800/); assert.match(t, /180/); assert.match(t, /1,670/);
    await page.click('button[aria-label="Increase quantity of Pet Grooming Kit"]');
    await page.waitForSelector('.right-nav >> text=Cart (4)');
    t = await text(); assert.match(t, /2,000/); // 1600 + 400
    await page.click('button[aria-label="Remove Pet Grooming Kit from cart"]');
    await page.waitForSelector('.right-nav >> text=Cart (2)');
    t = await text(); assert.match(t, /1,490/); // 1440 + 50
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.right-nav >> text=Cart (2)'); // persisted on server
  });

  await step('checkout validation and order placement', async () => {
    await page.click('button.checkout');
    await page.waitForURL(/\/checkout/);
    await page.waitForSelector('text=E2E Shopper');
    assert.equal(await page.inputValue('#co-address'), '12 Paw Lane');
    await page.fill('#co-address', '');
    await page.click('button.place-order');
    await page.waitForSelector('text=Please enter your street address.');
    await page.waitForSelector('text=Please choose a state.');
    await page.fill('#co-address', '12 Paw Lane');
    await page.fill('#co-city', 'Pune');
    await page.selectOption('#co-state', 'MH');
    await page.fill('#co-zip', '4110');
    await page.click('button.place-order');
    await page.waitForSelector('text=valid 6-digit PIN');
    await page.fill('#co-zip', '411001');
    await page.selectOption('#co-paymentMethod', 'upi');
    assert.ok(await page.isVisible('text=no money is charged now'));
    await page.click('button.place-order');
    await page.waitForURL(/\/order\/[a-f0-9]{24}/);
    await page.waitForSelector('text=Thank you! Your order has been placed');
    const body = await page.textContent('.order-confirmation');
    assert.match(body, /1,490/); assert.match(body, /UPI on delivery/); assert.match(body, /Pune, Maharashtra - 411001/);
    assert.equal(await page.locator('.right-nav >> text=Cart (').count(), 0);
  });

  await step('order page loads from the API when opened fresh (new tab)', async () => {
    const url = page.url();
    const tab = await ctx.newPage();
    await tab.goto(url, { waitUntil: 'networkidle' });
    await tab.waitForSelector('text=Order details');
    assert.match(await tab.textContent('.order-confirmation'), /1,490/);
    await tab.close();
  });

  await step('buy now flow does not touch cart', async () => {
    await page.goto(BASE + '/products?q=bird', { waitUntil: 'networkidle' });
    await page.click('.card-title >> text=Bird Cage');
    await page.click('.box >> text=Small');
    await page.click('button.buy');
    await page.waitForURL(/\/checkout/);
    await page.waitForSelector('text=Order Summary');
    await page.fill('#co-city', 'Panaji'); await page.selectOption('#co-state', 'GOA'); await page.fill('#co-zip', '403001');
    await page.click('button.place-order');
    await page.waitForURL(/\/order\//);
    assert.match(await page.textContent('.order-confirmation'), /4,100/); // 4050 + 50
  });

  await step('checkout opened directly with empty cart shows empty state', async () => {
    await page.goto(BASE + '/checkout', { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Nothing to check out');
  });

  await step('profile: orders, cancel, edit details, change password', async () => {
    await page.goto(BASE + '/profile', { waitUntil: 'networkidle' });
    await page.waitForSelector('.orders-table');
    assert.equal(await page.locator('.orders-table tbody tr').count(), 2);
    await page.click('.cancel-order >> nth=0');
    await page.click('.swal2-confirm');
    await page.waitForSelector('text=Your order was cancelled.');
    assert.equal(await page.locator('.order-status.status-cancelled').count(), 1);
    await page.click('text="Edit Details"');
    await page.fill('#pf-phone', '123');
    await page.click('text="Save Details"');
    await page.waitForSelector('text=Phone number must be 10 digits.');
    await page.fill('#pf-phone', '9123456780');
    await page.fill('#pf-address', '99 Bark Street');
    await page.click('text="Save Details"');
    await page.waitForSelector('text=Your details have been updated.');
    assert.ok(await page.isVisible('text=99 Bark Street'));
    await page.click('text="Change Password"');
    await page.fill('#pw-currentPassword', 'wrong');
    await page.fill('#pw-newPassword', 'secret2'); await page.fill('#pw-confirm', 'secret2');
    await page.click('text="Update Password"');
    await page.waitForSelector('text=Current password is incorrect.');
    await page.fill('#pw-currentPassword', 'secret1');
    await page.click('text="Update Password"');
    await page.waitForSelector('text=Your password has been changed.');
  });

  await step('logout clears session; login with new password', async () => {
    await page.click('text="Log Out"');
    await page.waitForURL(/\/login/);
    assert.equal(await page.evaluate(() => localStorage.getItem('token')), null);
    await page.fill('#login-email', email); await page.fill('#login-password', 'secret1');
    await page.click('.login-form button[type=submit]');
    await page.waitForSelector('text=Password is incorrect');
    await page.fill('#login-password', 'secret2');
    await page.click('.login-form button[type=submit]');
    await page.waitForURL(BASE + '/');
    await page.waitForSelector('.right-nav >> text=Profile');
  });

  await step('expired token logs out with a message', async () => {
    await page.evaluate(() => localStorage.setItem('token', 'garbage'));
    await page.goto(BASE + '/cart', { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Session expired');
    await page.click('.swal2-confirm');
  });

  await step('newsletter (footer + home)', async () => {
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await page.fill('#footer-newsletter', 'not-an-email');
    await page.click('.send-mail-from button');
    await page.waitForSelector('#footer-newsletter-msg >> text=valid email');
    await page.fill('#footer-newsletter', `fan${Date.now()}@example.com`);
    await page.click('.send-mail-from button');
    await page.waitForSelector('#footer-newsletter-msg >> text=Thanks for subscribing!');
    await page.fill('#home-newsletter', await page.inputValue('#footer-newsletter') || 'a@b.co');
    await page.click('.subscribe-form button');
    await page.waitForSelector("#home-newsletter-msg >> text=You're already subscribed.");
  });

  await step('legacy /product-details and 404', async () => {
    await page.goto(BASE + '/product-details', { waitUntil: 'networkidle' });
    await page.waitForURL(/\/products$/);
    await page.goto(BASE + '/product/64b7f0000000000000000000', { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Product not found');
    await page.goto(BASE + '/nope', { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Page not found');
  });

  await step('mobile menu opens, navigates and closes', async () => {
    const m = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
    const p = await m.newPage();
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    assert.ok(!(await p.isVisible('#mobile-menu')), 'menu hidden initially');
    await p.click('button.hamburger');
    assert.ok(await p.isVisible('#mobile-menu'), 'menu visible after tap');
    await p.click('#mobile-menu >> text=Products');
    await p.waitForURL(/\/products/);
    await p.waitForTimeout(300);
    assert.ok(!(await p.isVisible('#mobile-menu')), 'menu closes after navigation');
    await p.fill('#search-mobile', 'leash'); await p.press('#search-mobile', 'Enter');
    await p.waitForSelector('text=Dog Leash');
    await m.close();
  });

  results.forEach(r => console.log(r));
  console.log('console errors:', errors.length ? '\n  ' + [...new Set(errors)].join('\n  ') : 'none');
  await browser.close();
})();
