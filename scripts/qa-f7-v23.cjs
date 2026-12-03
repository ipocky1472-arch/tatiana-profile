// Optional browser acceptance check. Set NODE_PATH to a Playwright installation.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const base = process.env.QA_BASE_URL || 'http://127.0.0.1:4173';
const output = process.env.QA_OUTPUT || path.resolve('screenshots/f7-v23');
fs.mkdirSync(output, { recursive: true });
const sizes = [
  [1440, 900, false], [1280, 800, false],
  [340, 800, true], [375, 812, true], [390, 844, true], [430, 932, true],
];
const failures = [];
const report = [];
const assert = (condition, message) => { if (!condition) throw new Error(message); };

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox'],
  });
  try {
    for (const [width, height, mobile] of sizes.filter(([width]) => !process.env.QA_ONLY || width === Number(process.env.QA_ONLY))) {
      const label = `${width}x${height}`;
      const context = await browser.newContext({
        viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
        deviceScaleFactor: 1, reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => { if (message.type() === 'error') errors.push(`${message.text()} ${message.location().url}`); });
      page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
      const act = async locator => mobile ? locator.tap() : locator.click();
      const widthCheck = async stage => {
        const value = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, body: document.body.scrollWidth, viewport: innerWidth }));
        assert(Math.max(value.doc, value.body) <= value.viewport + 1, `${label} horizontal overflow at ${stage}: ${JSON.stringify(value)}`);
      };
      try {
        const response = await page.goto(`${base}/projects/f7/`, { waitUntil: 'networkidle', timeout: 30000 });
        assert(response.status() === 200, `${label} page HTTP ${response.status()}`);
        await widthCheck('load');

        if (mobile) {
          const menu = page.locator('#portfolio-menu');
          await act(menu);
          assert(await menu.getAttribute('aria-expanded') === 'true', `${label} menu failed to open`);
          assert(await page.locator('body').evaluate(el => el.classList.contains('ff7-menu-open')), `${label} menu body state missing`);
          assert(await page.locator('.ff7-chapters').evaluate(el => getComputedStyle(el).visibility === 'hidden'), `${label} chapter bar visible under menu`);
          await act(menu);
          assert(await menu.getAttribute('aria-expanded') === 'false', `${label} menu failed to close`);
          await widthCheck('menu');
        }

        await act(page.locator('.ff7-chapter-list a[href="#media-design"]'));
        await page.waitForTimeout(350);
        assert(await page.locator('.ff7-chapter-list a[href="#media-design"]').getAttribute('aria-current') === 'location', `${label} chapter state did not follow navigation`);
        const chapter = await page.locator('.ff7-chapter-list a[href="#media-design"]').evaluate(el => {
          const a = el.getBoundingClientRect(), b = el.parentElement.getBoundingClientRect();
          return { left: a.left, right: a.right, parentLeft: b.left, parentRight: b.right };
        });
        assert(chapter.left >= chapter.parentLeft - 2 && chapter.right <= chapter.parentRight + 2, `${label} active chapter clipped`);
        await page.locator('#delivery').evaluate(el => scrollTo(0, el.offsetTop - 140));
        await page.waitForTimeout(350);
        assert(await page.locator('.ff7-chapter-list a[href="#delivery"]').getAttribute('aria-current') === 'location', `${label} chapter state did not follow scrolling`);

        const mediaImgs = page.locator('#media-design img[src*="media-v23"]');
        assert(await mediaImgs.count() >= 10, `${label} original media details missing`);
        for (const img of await mediaImgs.all()) {
          await img.scrollIntoViewIfNeeded();
          await img.evaluate(async el => { if (!el.complete) await new Promise(resolve => { el.addEventListener('load', resolve, { once: true }); el.addEventListener('error', resolve, { once: true }); }); });
          assert(await img.evaluate(el => el.naturalWidth > 0), `${label} image failed: ${await img.getAttribute('src')}`);
        }
        await widthCheck('entertainment');
        if (width === 1440 || width === 390) {
          await page.locator('#media-design').evaluate(el => scrollTo(0, el.offsetTop - 90));
          await page.screenshot({ path: path.join(output, `media-top-${label}.png`) });
          await page.locator('.ff7-media-v23-icon-compare').scrollIntoViewIfNeeded();
          await page.screenshot({ path: path.join(output, `media-icons-${label}.png`) });
          await page.locator('.ff7-media-v23-home').scrollIntoViewIfNeeded();
          await page.screenshot({ path: path.join(output, `media-home-${label}.png`) });
          await page.locator('.ff7-media-v23-membership').scrollIntoViewIfNeeded();
          await page.screenshot({ path: path.join(output, `media-member-${label}.png`) });
        }

        const archive = page.locator('.ff7-media-v23-archive');
        await act(page.locator('.ff7-media-v23-archive > summary'));

        await act(page.locator('.ff7-media-v23-after-icons button').first());
        assert(await page.locator('#ff7-lightbox').evaluate(el => el.open), `${label} icon zoom did not open`);
        await act(page.locator('.ff7-lightbox-close'));
        assert(await archive.getAttribute('open') !== null, `${label} media archive failed to expand`);
        assert(await archive.locator('[role="tab"]').count() === 6, `${label} media board count changed`);
        await act(archive.locator('[role="tab"]').last());
        assert(await archive.locator('[role="tab"]').last().getAttribute('aria-selected') === 'true', `${label} media gallery tab failed`);
        await act(page.locator('.ff7-media-v23-archive > summary'));

        const sceneCats = page.locator('.ff7-v2-scene-cats button');
        assert(await sceneCats.count() >= 4, `${label} ADAS categories missing`);
        await act(sceneCats.nth(2));
        assert(await sceneCats.nth(2).getAttribute('aria-selected') === 'true', `${label} ADAS category failed`);
        await act(page.locator('.ff7-v2-scene-grid button').first());
        assert(await page.locator('.ff7-v2-scene-grid button').first().getAttribute('aria-pressed') === 'true', `${label} ADAS scene failed`);
        const instrumentTabs = page.locator('.ff7-v2-instrument-tabs button');
        assert(await instrumentTabs.count() >= 2, `${label} instrument presets missing`);
        await act(instrumentTabs.nth(1));
        assert(await instrumentTabs.nth(1).getAttribute('aria-selected') === 'true', `${label} instrument preset failed`);

        const voice = page.locator('.ff7-voice-demo');
        await act(voice.locator('.ff7-voice-enter'));
        await act(voice.locator('[data-voice-category]').first());
        await act(voice.locator('[data-voice-skill]').first());
        await act(voice.locator('.ff7-voice-action'));
        assert(await voice.locator('.ff7-voice-skill-detail').count() === 1, `${label} voice skill endpoint failed`);
        await act(voice.locator('.ff7-voice-back'));
        await act(voice.locator('[data-mode="settings"]'));
        await act(voice.locator('.ff7-voice-enter'));
        await act(voice.locator('[data-voice-setting]').last());
        const zone = voice.locator('[data-multi] button').last();
        const before = await zone.getAttribute('aria-pressed');
        await act(zone);
        assert(await zone.getAttribute('aria-pressed') !== before, `${label} multi-zone toggle failed`);
        await act(voice.locator('.ff7-voice-back'));

        await page.locator('.ff7-media-v23-home button').scrollIntoViewIfNeeded();
        const oldScroll = await page.evaluate(() => scrollY);
        await act(page.locator('.ff7-media-v23-home button'));
        assert(await page.locator('#ff7-lightbox').evaluate(el => el.open), `${label} image zoom did not open`);
        assert(await page.locator('body').evaluate(el => el.classList.contains('ff7-lightbox-open')), `${label} zoom body state missing`);
        await act(page.locator('.ff7-lightbox-tools [data-scale="up"]'));
        assert(await page.locator('.ff7-lightbox-tools [data-scale="reset"]').textContent() === '150%', `${label} image zoom-in failed`);
        await act(page.locator('.ff7-lightbox-tools [data-scale="down"]'));
        assert(await page.locator('.ff7-lightbox-tools [data-scale="reset"]').textContent() === '100%', `${label} image zoom-out failed`);
        await act(page.locator('.ff7-lightbox-close'));
        assert(!await page.locator('#ff7-lightbox').evaluate(el => el.open), `${label} image zoom did not close`);
        assert(Math.abs(await page.evaluate(() => scrollY) - oldScroll) < height, `${label} scroll position jumped after zoom`);
        await widthCheck('completed interactions');
        assert(errors.length === 0, `${label} console/page errors: ${errors.join(' | ')}`);
        report.push(`${label} ${mobile ? 'mobile touch' : 'desktop mouse'}: PASS`);
      } catch (error) {
        failures.push(`${label}: ${error.message}`);
        report.push(`${label}: FAIL ${error.message}`);
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log(report.join('\n'));
  if (failures.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
