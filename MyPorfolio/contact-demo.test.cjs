// Exercise the static demo locally; no external requests or real contact information.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

(async () => {
    const browser = await chromium.launch({
        headless: true,
        ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {})
    });
    try {
        const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
        await page.route(/^https?:\/\//, route => route.abort());
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(pathToFileURL(path.join(__dirname, 'My-Portfolio.html')).href);
        const form = page.locator('.contact-form');
        await form.scrollIntoViewIfNeeded();
        assert.match(await form.innerText(), /demo form.*not sent or saved/i);
        assert.equal(await form.getByLabel('Name', {exact:true}).count(), 1);
        assert.equal(await form.getByLabel('Email', {exact:true}).count(), 1);
        assert.equal(await form.getByLabel('Subject (optional)', {exact:true}).count(), 1);
        assert.equal(await form.getByLabel('Message', {exact:true}).count(), 1);
        const button = form.getByRole('button', { name: 'Check draft' });
        const status = form.getByRole('status');
        await button.click();
        assert.equal(await status.textContent(), ''); // required validation blocks empty submission
        await form.getByLabel('Name', {exact:true}).fill('Synthetic QA');
        await form.getByLabel('Email', {exact:true}).fill('test@example.invalid');
        await form.getByLabel('Message', {exact:true}).fill('Synthetic draft');
        const before = page.url();
        await button.click();
        assert.match(await status.textContent(), /Nothing was sent/);
        assert.equal(await form.getByLabel('Message', {exact:true}).inputValue(), 'Synthetic draft');
        assert.equal(page.url(), before);
        await form.getByLabel('Message', {exact:true}).fill('Edited draft');
        assert.equal(await status.textContent(), '');
        assert.deepEqual(errors, []);
        console.log('PASS: explicit demo notice, four labels, invalid submission, truthful status, draft retained, no navigation, reset status, no errors');
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
