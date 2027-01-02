// Lightweight offline DOM contract and script-event regression (no browser needed).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(process.argv[2] || __dirname + '/My-Portfolio.html', 'utf8');
const js = fs.readFileSync(process.argv[3] || __dirname + '/script.js', 'utf8');

assert.match(html, /id="contact-demo-note"[^>]*>[^<]*not sent or saved/);
for (const id of ['contact-name', 'contact-email', 'contact-subject', 'contact-message']) {
    assert.match(html, new RegExp('<label[^>]*for="' + id + '"'));
    assert.match(html, new RegExp('(?:input|textarea)[^>]*id="' + id + '"'));
}
assert.match(html, /id="contact-status"[^>]*role="status"/);
const handlers = {};
const status = { textContent: '' };
const form = {
    addEventListener: (type, handler) => handlers[type] = handler,
    reset: () => assert.fail('Draft must not be cleared')
};
const stub = {
    classList: { toggle() {}, add() {}, remove() {} }, setAttribute() {},
    addEventListener() {}, contains: () => false
};
const document = {
    querySelector: selector => selector === '.contact-form' ? form : stub,
    querySelectorAll: () => [],
    getElementById: id => id === 'contact-status' ? status : stub,
    addEventListener() {}, activeElement: null
};
const window = {
    matchMedia: () => ({ matches:false, addEventListener() {} }),
    addEventListener() {}, removeEventListener() {}
};
vm.runInNewContext(js, { document, window, alert: () => assert.fail('No misleading alert') });
let prevented = false;
handlers.submit({ preventDefault: () => prevented = true });
assert.equal(prevented, true);
assert.match(status.textContent, /Nothing was sent/);
handlers.input();
assert.equal(status.textContent, '');
console.log('PASS: disclosure, four label associations, live status, prevent submission, no reset/alert, stale status cleared');
