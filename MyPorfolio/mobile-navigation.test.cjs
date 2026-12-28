const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

(async () => {
    const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu'] });
    const errors = [];
    const checks = [];
    async function check(name, fn) {
        try { await fn(); checks.push({name, pass: true}); }
        catch (error) { checks.push({name, pass: false, error: error.message, actual: error.actual, expected: error.expected}); }
    }
    try {
        const page = await browser.newPage({viewport: {width: 390, height: 844}});
        await page.route(/^https?:\/\//, route => route.abort());
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(pathToFileURL(path.join(__dirname, 'My-Portfolio.html')).href, {waitUntil:'domcontentloaded'});
        const toggle = page.locator('.hamburger');
        const menu = page.locator('.nav-menu');
        const links = menu.locator('a');
        await check('mobile toggle has native button role and named disclosure state', async () => {
            assert.equal(await toggle.evaluate(el => el.tagName), 'BUTTON');
            assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
            assert.equal(await toggle.getAttribute('aria-controls'), await menu.getAttribute('id'));
            assert.ok(await toggle.getAttribute('aria-label'));
        });
        await check('closed mobile menu cannot receive keyboard focus', async () => {
            await page.locator('.logo').focus();
            await page.keyboard.press('Tab');
            assert.equal(await page.evaluate(() => document.activeElement.matches('.hamburger')), true);
            await links.first().evaluate(el => el.focus());
            assert.equal(await page.evaluate(() => document.activeElement.closest('.nav-menu') !== null), false);
        });
        await check('Enter opens menu and focuses first link; Escape closes and returns focus', async () => {
            await toggle.focus();
            await page.keyboard.press('Enter');
            assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
            await page.waitForFunction(() => document.activeElement === document.querySelector('.nav-link'), undefined, {timeout: 1000});
            await page.keyboard.press('Escape');
            assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
            assert.equal(await page.evaluate(() => document.activeElement.matches('.hamburger')), true);
        });
        await check('pointer opens and actual navigation closes the menu', async () => {
            await toggle.click();
            assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
            await links.nth(1).click();
            assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
            assert.equal(await menu.evaluate(el => el.inert), true);
            assert.equal(await page.evaluate(() => document.activeElement.id), 'about');
        });
        await check('resize from open mobile to desktop and back resets mobile disclosure', async () => {
            await toggle.click();
            await page.setViewportSize({width: 1200, height: 844});
            await page.waitForFunction(() => !document.querySelector('.nav-menu').inert);
            assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
            assert.equal(await menu.evaluate(el => getComputedStyle(el).visibility), 'visible');
            await links.first().focus();
            assert.equal(await page.evaluate(() => document.activeElement === document.querySelector('.nav-link')), true);
            await page.setViewportSize({width: 390, height: 844});
            await page.waitForFunction(() => document.querySelector('.nav-menu').inert);
            assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
        });
        await check('no page errors from disclosure actions', async () => assert.deepEqual(errors, []));
    } finally { await browser.close(); }
    console.log(JSON.stringify({checks, passed: checks.filter(c => c.pass).length, total: checks.length}, null, 2));
    if (checks.some(c => !c.pass)) process.exitCode = 1;
})().catch(error => {console.error(error); process.exitCode = 1;});
