// Validate chapter navigation and sharing without disturbing reading context.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const base = process.argv[2] || 'http://127.0.0.1:8765/';

(async () => {
  const browser = await chromium.launch({headless:true, channel:process.env.PLAYWRIGHT_CHANNEL || undefined});
  const errors = [];
  try {
    for (const width of [1440, 390, 320]) {
      const page = await browser.newPage({viewport:{width,height:844}, reducedMotion:'reduce'});
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', {configurable:true, value:{
          writeText: async text => {
            if (window.rejectClipboard) throw new Error('Clipboard denied');
            if (window.deferClipboard) await new Promise(resolve => { window.finishCopy = resolve; });
            window.copiedLink = text;
          }
        }});
      });
      const notesURL = new URL('project-notes.html?filter=live&q=inkline#inkline', base).href;
      await page.goto(notesURL, {waitUntil:'networkidle'});
      await page.waitForFunction(() => document.activeElement.id === 'inkline-title');
      await page.waitForFunction(() => document.querySelector('#case-navigation [aria-current]')?.hash === '#inkline');
      assert.equal(await page.locator('#inkline-title').evaluate(heading => heading.getBoundingClientRect().top >= document.querySelector('#case-navigation').getBoundingClientRect().bottom), true, 'Deep-linked heading clears both sticky bars');
      if (width === 1440) {
        await page.setViewportSize({width:390,height:844});
        await page.waitForFunction(() => {
          const active = document.querySelector('#case-navigation [aria-current]').getBoundingClientRect();
          const strip = document.querySelector('.case-reading-links').getBoundingClientRect();
          return active.left >= strip.left - 1 && active.right <= strip.right + 1;
        });
        await page.setViewportSize({width,height:844});
      }

      await page.locator('#case-navigation a[href="#gitlet"]').click();
      await page.waitForFunction(() => document.activeElement.id === 'gitlet-title');
      assert.equal(new URL(page.url()).searchParams.get('q'), 'inkline');
      assert.equal(await page.locator('#gitlet-title').evaluate(heading => heading.getBoundingClientRect().top >= document.querySelector('#case-navigation').getBoundingClientRect().bottom), true);
      assert.equal(new URL(await page.locator('.case-back').getAttribute('href'), base).hash, '#gitlet');
      await page.goBack();
      await page.waitForFunction(() => document.activeElement.id === 'inkline-title');
      const previousURL = page.url();
      await page.locator('#procmon').evaluate(section => section.scrollIntoView({block:'start'}));
      await page.waitForFunction(() => document.querySelector('#case-navigation [aria-current]')?.hash === '#procmon');
      assert.equal(page.url(), previousURL, 'Scrollspy must not rewrite browser history');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'inkline-title', 'Scrolling does not steal focus');

      const copy = page.locator('#procmon .copy-section-link');
      await copy.click();
      await page.waitForFunction(() => document.querySelector('#procmon .copy-link-status').textContent === 'Link copied');
      assert.equal(await page.evaluate(() => window.copiedLink), new URL('project-notes.html#procmon', base).href);
      assert.equal(page.url(), previousURL, 'Sharing does not remove the visitor\'s search context');
      assert.equal(await copy.evaluate(button => document.activeElement === button), true);

      await page.evaluate(() => { window.rejectClipboard = true; });
      await copy.click();
      const fallback = page.locator('#procmon .section-link-fallback');
      await fallback.waitFor({state:'visible'});
      assert.equal(await fallback.inputValue(), new URL('project-notes.html#procmon', base).href);
      assert.equal(await page.locator('#procmon .copy-link-status').innerText(), 'Select and copy the link below.');
      assert.equal(await fallback.evaluate(input => input.readOnly && document.activeElement === input), true);
      await page.evaluate(() => { window.rejectClipboard = false; window.deferClipboard = true; });
      await copy.click();
      await fallback.focus();
      await page.evaluate(() => window.finishCopy());
      await fallback.waitFor({state:'hidden'});
      assert.equal(await copy.evaluate(button => document.activeElement === button), true, 'A completed copy preserves focus when hiding the manual fallback');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      await page.close();
      console.log(`${width}px: sticky chapters, anchor clearance, history, focus, sharing and clipboard fallback passed`);
    }
    const noJS = await browser.newPage({javaScriptEnabled:false, viewport:{width:320,height:844}});
    await noJS.goto(new URL('project-notes.html', base).href);
    assert.equal(await noJS.locator('#case-navigation').isVisible(), true);
    assert.equal(await noJS.locator('.copy-section-link').count(), 0);
    await noJS.locator('#case-navigation a[href="#procmon"]').click();
    assert.equal(new URL(noJS.url()).hash, '#procmon');
    assert.equal(await noJS.locator('#procmon-title').evaluate(heading => {
      const top = heading.getBoundingClientRect().top;
      return top >= 0 && top < innerHeight;
    }), true);
    assert.equal(await noJS.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await noJS.close();
    assert.deepEqual(errors, []);
    console.log('Native chapter links work without JavaScript; no script errors.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
