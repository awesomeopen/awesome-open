/* Called from the core suite while About is open. */
const assert = require('node:assert/strict');
module.exports = async ({browser, page, capture}) => {
  await page.getByRole('link', {name: 'Automation / How it works', exact: true}).click();
  await page.getByRole('heading', {name: 'How it works', exact: true}).waitFor();
  const route = page.url();
  assert.ok(new URL(route).pathname.endsWith('/automation/'));
  await page.getByRole('link', {name: 'Back to About', exact: true}).click();
  await page.locator('#pane-about').waitFor({state: 'visible'});
  const context = await browser.newContext({javaScriptEnabled: false});
  try {
    const map = await context.newPage();
    for (const width of [1280, 390]) {
      await map.setViewportSize({width, height: 900});
      await map.goto(route);
      assert.equal(await map.locator('script').count(), 0);
      assert.ok(await map.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No horizontal overflow');
      await map.keyboard.press('Tab');
      assert.equal(await map.locator(':focus').textContent(), 'Skip to pipeline');
      await map.keyboard.press('Enter');
      assert.equal(new URL(map.url()).hash, '#pipeline');
      await map.locator('summary').focus();
      await map.keyboard.press('Enter');
      assert.equal(await map.locator('details').getAttribute('open'), '');
      assert.ok(await map.locator('details').textContent().then(t => t.includes('new-artwork-only')));
      assert.equal(await map.locator('.ownership > div').count(), 3);
      assert.ok(await map.getByRole('complementary', {name: 'Oversight and external listings'}).textContent().then(t => t.includes('outside this publication path')));
      const keyColumns = await map.locator('.ownership > div').first().evaluate(n => getComputedStyle(n).gridTemplateColumns.split(' ').length);
      assert.equal(keyColumns, width < 640 ? 1 : 2);
      const columns = await map.locator('.branches').evaluate(n => getComputedStyle(n).gridTemplateColumns.split(' ').length);
      assert.equal(columns, width < 640 ? 1 : 3);
      await map.evaluate(() => scrollTo(0, 0));
      await capture('automation-' + width + '.png', map);
    }
  } finally { await context.close(); }
};
