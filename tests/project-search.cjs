// Exercise search together with category filters, archive state, and native history.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const base = process.argv[2] || 'http://127.0.0.1:8765/';

(async () => {
  const browser = await chromium.launch({headless:true, channel:process.env.PLAYWRIGHT_CHANNEL || undefined});
  const errors = [];
  try {
    for (const width of [1440, 390, 320]) {
      const page = await browser.newPage({viewport:{width, height:844}, reducedMotion:'reduce'});
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(`${base}?q=balloon`);
      assert.equal(await page.locator('#site-welcome').evaluate(dialog => dialog.open), false, 'Shared searches bypass the opening');
      const input = page.locator('#project-search');
      assert.equal(await input.inputValue(), 'balloon');
      assert.deepEqual(await page.locator('.project-card:visible').evaluateAll(cards => cards.map(card => card.id)), ['balloonshooter']);
      assert.equal(await page.locator('#more-projects').evaluate(details => details.open), true);
      await page.locator('#clear-project-search').click();
      assert.equal(await page.locator('.project-card:visible').count(), 3, 'Clearing search restores the archive disclosure');
      assert.equal(await input.evaluate(element => element === document.activeElement), true);
      assert.equal(new URL(page.url()).searchParams.has('q'), false);

      await input.fill('  SPRING boot  ');
      assert.deepEqual(await page.locator('.project-card:visible').evaluateAll(cards => cards.map(card => card.id)), ['patientflow', 'life-preference']);
      await input.press('Escape');
      assert.equal(await input.inputValue(), '');
      assert.equal(await page.locator('.project-card:visible').count(), 3);
      await input.fill('linux');
      await page.locator('[data-filter=apps]').click();
      assert.equal(await page.locator('#project-empty').isVisible(), true);
      assert.equal(await page.locator('.project-card:visible').count(), 0);
      await page.goBack();
      await page.waitForFunction(() => document.querySelector('[data-filter=all]').getAttribute('aria-pressed') === 'true');
      assert.equal(await input.inputValue(), 'linux');
      assert.equal(await page.locator('#procmon').isVisible(), true);

      await page.locator('#procmon .project-actions a').first().click();
      await page.waitForURL('**/project-notes.html?q=linux#procmon');
      await page.locator('.case-back').click();
      await page.waitForURL('**/index.html?q=linux#procmon');
      assert.equal(await input.inputValue(), 'linux');
      assert.equal(await page.locator('#procmon').isVisible(), true);
      await page.waitForFunction(() => document.activeElement.closest('.project-card')?.id === 'procmon');

      await input.fill('<img src=x onerror=alert(1)>');
      assert.equal(await page.locator('#project-empty').isVisible(), true);
      assert.equal(await page.locator('#project-count img').count(), 0, 'Search terms are rendered as text');
      await page.locator('#reset-project-search').click();
      assert.equal(await input.inputValue(), '');
      assert.equal(await page.locator('[data-filter=all]').getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('.project-card:visible').count(), 12, 'Returning to Procmon opened the archive, and resetting keeps it open');

      await page.goto(`${base}?filter=apps&q=inkline#gitlet`);
      assert.equal(await page.locator('#gitlet').isVisible(), true, 'An explicit project link takes precedence over incompatible search');
      assert.equal(new URL(page.url()).searchParams.has('q'), false);
      assert.equal(new URL(page.url()).searchParams.has('filter'), false);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      await page.close();
      console.log(`${width}px: search, filters, archive state, empty results, history, notes return, and deep links passed`);
    }
    const noJS = await browser.newPage({javaScriptEnabled:false, viewport:{width:320, height:844}});
    await noJS.goto(base);
    assert.equal(await noJS.locator('.project-search').isVisible(), false);
    assert.equal(await noJS.locator('#project-empty').isVisible(), false);
    await noJS.locator('#more-projects summary').click();
    assert.equal(await noJS.locator('.project-card:visible').count(), 12);
    await noJS.close();
    assert.deepEqual(errors, []);
    console.log('Search degrades cleanly without JavaScript; no script errors.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
