// Verify the optional opening never blocks deliberate navigation or returning visits.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const base = process.argv[2] || 'http://127.0.0.1:8765/';
const screenshotDirectory = process.env.PORTFOLIO_SCREENSHOT_DIR;

async function checkScene(page, portrait) {
  await page.locator('.welcome-scene').evaluate(image => image.decode());
  const scene = await page.locator('.welcome-scene').evaluate((image, isPortrait) => {
    const box = image.getBoundingClientRect();
    const style = getComputedStyle(image);
    const scale = Math.max(box.width / image.naturalWidth, box.height / image.naturalHeight);
    const position = style.objectPosition.split(/\s+/);
    const offset = (available, size, value) => value.endsWith('%') ? (available - size) * parseFloat(value) / 100 : parseFloat(value);
    const x = box.left + offset(box.width,image.naturalWidth * scale,position[0]);
    const y = box.top + offset(box.height,image.naturalHeight * scale,position[1]);
    const original = isPortrait ? {left:200,right:385,top:1365,bottom:1465} : {left:523,right:769,top:730,bottom:865};
    const plate = Object.fromEntries(Object.entries(original).map(([edge,value]) => [edge,value * scale + (edge === 'left' || edge === 'right' ? x : y)]));
    const card = document.querySelector('.welcome-card').getBoundingClientRect();
    return {
      source:new URL(image.currentSrc).pathname,
      fit:style.objectFit,
      inside:plate.left >= 0 && plate.top >= 0 && plate.right <= innerWidth && plate.bottom <= innerHeight,
      overlaps:plate.left < card.right && plate.right > card.left && plate.top < card.bottom && plate.bottom > card.top,
      plate
    };
  },portrait);
  assert.ok(scene.source.endsWith(portrait ? '/assets/hero-seaside-portrait.jpg' : '/assets/hero-seaside.jpg'), 'The opening selects the screen-appropriate composition');
  assert.equal(scene.fit,'cover');
  assert.equal(scene.inside,true, `The complete nameplate remains on screen: ${JSON.stringify(scene.plate)}`);
  assert.equal(scene.overlaps,false,'The welcome card does not cover the nameplate');
}

(async () => {
  const browser = await chromium.launch({headless:true,channel:process.env.PLAYWRIGHT_CHANNEL || undefined});
  const errors = [];
  const newPage = async options => {
    const page = await browser.newPage(options);
    page.on('pageerror', error => errors.push(error.message));
    return page;
  };
  try {
    for (const width of [1440,390]) {
      for (const dismissal of ['.welcome-portrait','.welcome-enter','.welcome-skip','Escape']) {
        const page = await newPage({viewport:{width,height:width <= 650 ? 844 : 900},reducedMotion:'no-preference'});
        await page.goto(base, {waitUntil:'networkidle'});
        const welcome = page.locator('#site-welcome');
        await welcome.waitFor({state:'visible'});
        assert.equal(await welcome.evaluate(dialog => dialog.open && dialog.matches(':modal')),true);
        assert.equal(await page.evaluate(() => Boolean(document.activeElement.closest('#site-welcome'))),true);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),false);
        if (dismissal === '.welcome-portrait') {
          await page.waitForTimeout(300);
          await checkScene(page,width <= 650);
        }
        if (screenshotDirectory && dismissal === '.welcome-portrait') {
          await page.evaluate(() => document.fonts.ready);
          await page.locator('.welcome-portrait img').evaluate(image => image.decode());
          await page.waitForTimeout(400);
          await page.screenshot({path:path.join(screenshotDirectory,`shanhai-light-entry-${width}.png`)});
        }
        if (dismissal === 'Escape') {
          for (let tab = 0; tab < 6; tab++) {
            await page.keyboard.press('Tab');
            // Native dialogs may yield focus to browser chrome between cycles.
            assert.equal(await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement.closest('#site-welcome'))),true, 'Keyboard focus must not enter the underlying website');
          }
          await page.keyboard.press('Escape');
        } else await page.locator(dismissal).click();
        await welcome.waitFor({state:'hidden'});
        assert.equal(await page.evaluate(() => sessionStorage.getItem('portfolio:welcome-seen')),'1');
        await page.waitForFunction(() => document.activeElement.id === 'hero-title');
        if (screenshotDirectory && dismissal === '.welcome-portrait') {
          await page.evaluate(() => window.scrollTo(0,0));
          await page.screenshot({path:path.join(screenshotDirectory,`shanhai-light-main-${width}.png`)});
        }
        await page.reload({waitUntil:'networkidle'});
        assert.equal(await welcome.isVisible(),false, 'The opening stays dismissed when the tab reloads');
        if (dismissal === '.welcome-enter') {
          const reopen = page.locator('footer [data-open-welcome]');
          await reopen.click();
          await welcome.waitFor({state:'visible'});
          await page.keyboard.press('Escape');
          await welcome.waitFor({state:'hidden'});
          await page.waitForFunction(() => document.activeElement.matches('[data-open-welcome]'));
        }
        await page.close();
      }
      console.log(`${width}px: first visit, avatar/Enter/Skip/Escape, focus, reload and footer reopening passed`);
    }

    for (const viewport of [{width:320,height:568},{width:844,height:390},{width:1280,height:650},{width:768,height:1024},{width:1024,height:1024}]) {
      const page = await newPage({viewport,reducedMotion:'reduce'});
      await page.goto(base,{waitUntil:'networkidle'});
      await page.locator('#site-welcome').waitFor({state:'visible'});
      await checkScene(page,viewport.width <= viewport.height);
      await page.close();
    }

    for (const destination of ['#research','?filter=live','project-notes.html#inkline']) {
      const page = await newPage({viewport:{width:390,height:844}});
      await page.goto(new URL(destination,base).href,{waitUntil:'networkidle'});
      assert.equal(await page.locator('#site-welcome[open]').count(),0, `${destination}: deliberate navigation bypasses the opening`);
      assert.equal(await page.locator('#main').isVisible(),true);
      await page.close();
    }

    const reduced = await newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    await reduced.goto(base,{waitUntil:'networkidle'});
    await reduced.locator('#site-welcome').waitFor({state:'visible'});
    assert.equal(await reduced.locator('#site-welcome, #site-welcome *').evaluateAll(elements => elements.every(element => {
      const style = getComputedStyle(element);
      return style.animationName === 'none' && style.transitionDuration.split(',').every(duration => parseFloat(duration) === 0);
    })),true,'Reduced motion disables all opening animations and transitions');
    await reduced.locator('.welcome-skip').click();
    await reduced.locator('#site-welcome').waitFor({state:'hidden'});
    await reduced.close();

    const noJS = await newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});
    await noJS.goto(base,{waitUntil:'load'});
    assert.equal(await noJS.locator('#site-welcome[open]').count(),0);
    assert.equal(await noJS.locator('#hero-title').isVisible(),true);
    assert.equal(await noJS.locator('#navigation').isVisible(),true);
    assert.equal(await noJS.locator('#research .publication').first().isVisible(),true);
    assert.equal(await noJS.evaluate(() => document.documentElement.scrollWidth > innerWidth),false);
    await noJS.close();
    assert.deepEqual(errors,[]);
    console.log('Deep links, filters, notes, reduced motion and no-JavaScript access passed; no script errors.');
  } finally { await browser.close(); }
})().catch(error => {console.error(error);process.exit(1)});
