// Verify optional lighting stays idle, respects input preferences, and preserves hit targets.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const base = process.argv[2] || 'http://127.0.0.1:8765/';

async function stirWater(page, heading) {
  await heading.scrollIntoViewIfNeeded();
  const box = await heading.boundingBox();
  await page.mouse.move(box.x + 16, box.y + box.height / 2);
  await page.waitForTimeout(310);
  await page.mouse.move(box.x + Math.min(box.width - 8, 120), box.y + box.height / 2, {steps:8});
  await page.waitForFunction(() => document.querySelectorAll('.water-ripple').length > 0);
}

(async () => {
  const browser = await chromium.launch({headless:true, channel:process.env.PLAYWRIGHT_CHANNEL || undefined});
  const errors = [];
  try {
    for (const path of ['', 'project-notes.html']) {
      const page = await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
      await page.addInitScript(() => sessionStorage.setItem('portfolio:welcome-seen', '1'));
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(() => {
        const nativeFrame = window.requestAnimationFrame;
        window.executedFrames = 0;
        window.requestAnimationFrame = callback => nativeFrame.call(window, time => {
          window.executedFrames++;
          callback(time);
        });
      });
      await page.goto(new URL(path, base).href, {waitUntil:'networkidle'});
      await page.evaluate(() => document.fonts.ready);
      const surface = page.locator('#patientflow');
      const heading = surface.locator('h2, h3').first();
      await heading.scrollIntoViewIfNeeded();
      await page.waitForTimeout(750);
      await heading.hover();
      await page.waitForFunction(() => document.querySelector('.pointer-aura').classList.contains('is-visible')
        && document.querySelector('#patientflow').classList.contains('is-pointer-lit'));
      assert.equal(await page.locator('.pointer-aura').count(), 1);
      assert.equal(await surface.evaluate(element => element.classList.contains('is-pointer-lit')), true);
      assert.equal(await page.locator('.pointer-aura, .surface-light, .image-sheen').evaluateAll(elements =>
        elements.every(element => element.getAttribute('aria-hidden') === 'true' && getComputedStyle(element).pointerEvents === 'none')
      ), true, 'Lighting must neither enter the accessibility tree nor intercept links');

      const box = await heading.boundingBox();
      await page.mouse.move(box.x + Math.min(box.width - 4, 120), box.y + box.height / 2);
      // Allow easing and image/font-driven layout updates to settle, then check for idle work.
      await page.waitForTimeout(1000);
      const settled = await page.evaluate(() => ({
        frames:window.executedFrames,
        transform:document.querySelector('.pointer-aura__light').style.transform
      }));
      await page.waitForTimeout(350);
      assert.deepEqual(await page.evaluate(() => ({
        frames:window.executedFrames,
        transform:document.querySelector('.pointer-aura__light').style.transform
      })), settled, 'A stationary pointer must stop requesting animation frames');

      // Ripples follow deliberate movement, stay bounded, and finish by themselves.
      for (let movement = 0; movement < 6; movement++) await stirWater(page, heading);
      assert.ok(await page.locator('.water-ripple').count() <= 5, 'A long mouse trail cannot grow the ripple pool');
      assert.equal(await page.locator('.water-ripple').evaluateAll(elements => elements.every(element =>
        element.getAttribute('aria-hidden') === 'true' && getComputedStyle(element).pointerEvents === 'none'
        && element.parentElement.classList.contains('surface-light')
      )), true, 'Ripples stay in the decorative layer under the text');
      await page.waitForTimeout(1450);
      assert.equal(await page.locator('.water-ripple').count(), 0, 'A still pointer leaves no animated ripples behind');
      assert.equal(await page.evaluate(() => document.getAnimations().filter(animation => animation.effect?.target?.classList?.contains('water-ripple')).length), 0);

      await stirWater(page, heading);
      await page.keyboard.press('Tab');
      assert.equal(await page.locator('.pointer-aura.is-visible').count(), 0);
      assert.equal(await page.locator('.is-pointer-lit').count(), 0);
      assert.equal(await page.locator('.water-ripple').count(), 0, 'Keyboard input clears the moving light');
      await stirWater(page, heading);
      await page.emulateMedia({reducedMotion:'reduce'});
      await heading.hover();
      assert.equal(await page.locator('.pointer-aura.is-visible').count(), 0);
      assert.equal(await page.locator('.pointer-aura').evaluate(element => getComputedStyle(element).display), 'none');
      assert.equal(await page.locator('.water-ripple').count(), 0, 'Changing motion preferences cancels active ripples');
      assert.equal(await page.locator('.section-heading, .case-heading, .project-card, .now-card, .publication, .case-facts').evaluateAll(elements =>
        elements.every(element => getComputedStyle(element).animationName === 'none' && Number(getComputedStyle(element).opacity) === 1)
      ), true, 'Reduced motion keeps every heading and card fully readable');

      await page.emulateMedia({reducedMotion:'no-preference'});
      await heading.hover();
      await page.mouse.move(box.x + 24, box.y + box.height / 2);
      await page.waitForFunction(() => document.querySelector('.pointer-aura').classList.contains('is-visible'));
      await stirWater(page, heading);
      await page.evaluate(() => window.scrollBy(0, 25));
      await page.waitForFunction(() => document.querySelectorAll('.water-ripple').length === 0);
      await stirWater(page, heading);
      await page.mouse.move(-10, -10);
      await page.waitForFunction(() => document.querySelectorAll('.water-ripple').length === 0);
      if (!path) {
        for (const [selector, target] of [
          ['.hero-image', '.hero-caption'],
          ['.learning-log', 'h3'],
          ['.contact-section', 'h2']
        ]) {
          const region = page.locator(selector);
          const pointerTarget = region.locator(target).first();
          await pointerTarget.scrollIntoViewIfNeeded();
          await page.waitForTimeout(750);
          await pointerTarget.hover();
          await page.waitForFunction(selector => document.querySelector(selector).classList.contains('is-pointer-lit'), selector);
          const lightLayer = region.locator(':scope > .surface-light');
          assert.equal(await lightLayer.evaluate(element => getComputedStyle(element).pointerEvents), 'none');
          assert.equal(await region.evaluate(element => {
            const target = element.querySelector('a');
            if (!target) return true;
            const bounds = target.getBoundingClientRect();
            if (bounds.bottom < 0 || bounds.top > innerHeight) return true;
            const hit = document.elementFromPoint(bounds.left + bounds.width / 2, Math.max(0, bounds.top) + Math.min(bounds.height / 2, innerHeight - Math.max(0, bounds.top) - 1));
            return Boolean(hit && target.contains(hit));
          }), true, `${selector}: decorative light must preserve link hit targets`);
        }
        await page.goto(new URL('#contact', base).href, {waitUntil:'networkidle'});
        const contactHeading = page.locator('#contact h2');
        await stirWater(page, contactHeading);
        await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('#contact > .surface-light')).opacity) === 1);
        assert.equal(await contactHeading.evaluate(heading => document.activeElement === heading), true, 'Water remains visible when an anchor leaves the heading focused');
        await page.keyboard.press('Tab');
        assert.equal(await page.locator('.water-ripple').count(), 0);
      }
      await page.close();
      console.log(`${path || 'homepage'}: water lighting, bounded ripples, idle cleanup, scroll/exit, keyboard and reduced motion passed`);
    }

    const touch = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
    await touch.addInitScript(() => sessionStorage.setItem('portfolio:welcome-seen', '1'));
    touch.on('pageerror', error => errors.push(error.message));
    await touch.goto(base, {waitUntil:'networkidle'});
    assert.equal(await touch.evaluate(() => matchMedia('(pointer: coarse)').matches), true);
    await touch.mouse.move(100, 180);
    await touch.touchscreen.tap(100, 180);
    assert.equal(await touch.locator('.pointer-aura.is-visible, .is-pointer-lit').count(), 0);
    assert.equal(await touch.locator('.water-ripple').count(), 0);
    assert.equal(await touch.locator('.pointer-aura, .surface-light, .image-sheen').evaluateAll(elements =>
      elements.every(element => getComputedStyle(element).display === 'none')
    ), true, 'Touchscreen browsing must not enable pointer decoration');
    await touch.close();
    assert.deepEqual(errors, []);
    console.log('Touchscreen lighting remains disabled; no script errors.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
