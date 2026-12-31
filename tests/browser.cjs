// Run with node --test tests/browser.cjs with playwright-core and Chrome available.
const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const {chromium, devices} = require('playwright-core');
const url = pathToFileURL(path.join(__dirname, '../docs/index.html')).href;
let browser;

before(async () => {
  browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || 'chrome'});
});
after(async () => browser?.close());

test('The empty palette reserves the space occupied by the swatches', async t => {
  const empty = await browser.newPage({javaScriptEnabled:false});
  const ready = await browser.newPage();
  t.after(async () => Promise.all([empty.close(), ready.close()]));
  await Promise.all([empty.goto(url), ready.goto(url)]);
  assert.equal(await empty.locator('.swatch').count(), 0);
  assert.equal(await ready.locator('.swatch').count(), 5);
  for (const [width,height] of [[360,640],[412,823],[760,1024],[761,900],[920,768],[921,768],[1440,900]]) {
    for (const page of [empty,ready]) await page.setViewportSize({width,height});
    for (const selector of ['#palette','.subnav']) {
      const before = await empty.locator(selector).boundingBox();
      const after = await ready.locator(selector).boundingBox();
      assert.ok(before.height > 0 && Math.abs(before.height-after.height) < 1, selector+' height at '+width);
      assert.ok(Math.abs(before.y-after.y) < 1, selector+' position at '+width);
    }
  }
});

test('A fast touch drag leaves the next Undo tap active', async t => {
  const page = await browser.newPage(devices['Pixel 7']);
  t.after(() => page.close());
  await page.goto(url);
  const client = await page.context().newCDPSession(page);
  const grip = page.locator('.grip');
  const colors = () => page.locator('.hex').allTextContents();
  const initial = await colors();
  const a = await grip.first().boundingBox(), b = await grip.nth(1).boundingBox();
  const touch = (type,y) => client.send('Input.dispatchTouchEvent', {
    type, touchPoints: y == null ? [] : [{x:a.x+a.width/2, y:y+a.height/2}]
  });
  await touch('touchStart',a.y);
  for (let i=1; i<=6; i++) await touch('touchMove',a.y+(b.y-a.y)*i/6);
  await touch('touchEnd');
  assert.deepEqual(await colors(), [initial[1],initial[0],...initial.slice(2)]);
  await page.locator('[data-action=undo]').tap();
  assert.deepEqual(await colors(), initial);
  await grip.first().tap();
  assert.equal(await page.locator('#modalTitle').textContent(), 'Move color');
});
