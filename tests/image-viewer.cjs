// Exercise the image dialog and reading controls with a keyboard and small screens.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const base = process.argv[2] || 'http://127.0.0.1:8765/';

(async () => {
  const browser = await chromium.launch({headless:true, channel:process.env.PLAYWRIGHT_CHANNEL || undefined});
  const errors = [];
  try {
    for (const width of [1440, 390, 320]) {
      const page = await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(() => sessionStorage.setItem('portfolio:welcome-seen', '1'));
      await page.goto(base, {waitUntil:'networkidle'});
      const link = page.locator('.hero-image-link');
      const viewer = page.locator('#illustration-viewer');
      const close = viewer.getByRole('button', {name:'Close illustration'});
      assert.equal(await page.getByRole('button', {name:'Back to top'}).isVisible(), false);

      await link.focus();
      await page.keyboard.press('Enter');
      await viewer.waitFor({state:'visible'});
      await viewer.locator('img').evaluate(image => image.decode());
      assert.equal(await viewer.evaluate(dialog => dialog.matches(':modal')), true);
      assert.equal(await close.evaluate(button => button === document.activeElement), true);
      assert.equal(await viewer.evaluate(dialog => {
        const image = dialog.querySelector('img');
        const bounds = image.getBoundingClientRect();
        const frame = dialog.getBoundingClientRect();
        return Math.abs(bounds.width / bounds.height - image.naturalWidth / image.naturalHeight) < .01
          && bounds.left >= frame.left && bounds.right <= frame.right
          && bounds.top >= frame.top && bounds.bottom <= frame.bottom;
      }), true, `${width}px: the full illustration fits inside its dialog`);
      for (let step = 0; step < 5; step++) {
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(() => Boolean(document.activeElement.closest('#illustration-viewer'))), true, 'Tab stays inside the modal');
      }
      await page.keyboard.press('Escape');
      await viewer.waitFor({state:'hidden'});
      await page.waitForFunction(() => !document.documentElement.classList.contains('image-viewer-open'));
      assert.equal(await link.evaluate(anchor => anchor === document.activeElement), true);
      assert.equal(await page.locator('html').evaluate(root => root.classList.contains('image-viewer-open')), false);

      await link.click();
      await close.click();
      await viewer.waitFor({state:'hidden'});
      await link.click();
      await page.mouse.click(3, 3);
      await viewer.waitFor({state:'hidden'});
      assert.equal(await link.evaluate(anchor => anchor === document.activeElement), true);
      assert.equal(await link.evaluate(anchor => {
        let intercepted;
        const record = event => { intercepted = event.defaultPrevented; event.preventDefault(); };
        anchor.addEventListener('click', record, {once:true});
        anchor.dispatchEvent(new MouseEvent('click', {bubbles:true,cancelable:true,ctrlKey:true}));
        return intercepted;
      }), false, 'The viewer must not intercept modifier-clicks');
      assert.equal(await viewer.isVisible(), false);
      await link.click();
      const [original] = await Promise.all([page.waitForEvent('popup'), viewer.getByRole('link', {name:'Open original'}).click()]);
      await original.waitForLoadState('domcontentloaded');
      assert.ok(original.url().includes('/assets/hero-seaside.jpg'));
      await original.close();
      await close.click();

      await page.locator('#contact').scrollIntoViewIfNeeded();
      const topButton = page.getByRole('button', {name:'Back to top'});
      await topButton.waitFor({state:'visible'});
      assert.ok(Number(await topButton.evaluate(button => button.style.getPropertyValue('--page-progress'))) > .8);
      await topButton.focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => scrollY === 0);
      await topButton.waitFor({state:'hidden'});
      assert.equal(await page.evaluate(() => document.activeElement.id), 'hero-title');
      assert.equal(await topButton.isVisible(), false);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      await page.close();
      console.log(`${width}px: image dialog, dismissal, focus, modifier-click, reading progress and return to top passed`);
    }

    const notes = await browser.newPage({reducedMotion:'reduce'});
    notes.on('pageerror', error => errors.push(error.message));
    await notes.goto(new URL('project-notes.html', base).href);
    await notes.locator('#agent-skills').scrollIntoViewIfNeeded();
    await notes.getByRole('button', {name:'Back to top'}).click();
    await notes.waitForFunction(() => scrollY === 0);
    assert.equal(await notes.evaluate(() => document.activeElement === document.querySelector('main h1')), true);
    await notes.close();

    const noJS = await browser.newPage({javaScriptEnabled:false});
    await noJS.goto(base);
    const [fallback] = await Promise.all([noJS.waitForEvent('popup'), noJS.locator('.hero-image-link').click()]);
    await fallback.waitForLoadState('domcontentloaded');
    assert.ok(fallback.url().includes('/assets/hero-seaside.jpg'));
    await fallback.close();
    await noJS.close();
    assert.deepEqual(errors, []);
    console.log('Project notes return to top and no-JavaScript image navigation passed; no script errors.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
